import crypto from 'crypto';
import {ClaudeCodeApiApplication} from '../application';
import {NOTIFICATION_SERVICE, NotificationService} from './notification.service';
import {APP_ORIGINS, DEFAULT_ALLOWED_ORIGINS, readConfig} from '../config/app-config';
import WebSocket, {WebSocketServer} from 'ws';
import http from 'http';

const MAX_CONNECTIONS_PER_IP = 20;
const connectionsByIp = new Map<string, number>();

const IPV4_REGEX = /^(\d{1,3}\.){3}\d{1,3}$/;
const IPV6_REGEX = /^[0-9a-fA-F:]+$/;

function isValidIp(ip: string): boolean {
  return IPV4_REGEX.test(ip) || IPV6_REGEX.test(ip);
}

const WS_TRUSTED_PROXY_IPS = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

function getClientIp(req: http.IncomingMessage): string {
  const socketIp = req.socket.remoteAddress ?? 'unknown';
  if (WS_TRUSTED_PROXY_IPS.has(socketIp)) {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string') {
      const candidate = forwarded.split(',')[0].trim();
      if (isValidIp(candidate)) return candidate;
    }
  }
  return socketIp;
}

const ORIGIN_SEPARATOR = ',';

function getAllowedOrigins(): string[] {
  const fromEnv = process.env.WEBSOCKET_ALLOWED_ORIGINS;
  const configured = fromEnv ? fromEnv.split(ORIGIN_SEPARATOR).map(o => o.trim()).filter(o => o.length > 0) : [];
  const base = configured.length > 0 ? configured : DEFAULT_ALLOWED_ORIGINS;
  return [...new Set([...APP_ORIGINS, ...base])];
}

// Same-origin: o Origin do WebSocket bate com o host por onde a requisição
// chegou. Cobre o acesso via ngrok (cuja URL muda a cada restart) sem precisar
// cadastrar o domínio manualmente — a própria página servida pela API sempre
// pode abrir o WS.
function isSameOrigin(req: http.IncomingMessage, origin: string): boolean {
  const host = req.headers['x-forwarded-host'] ?? req.headers['host'];
  if (typeof host !== 'string') return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function isOriginAllowed(req: http.IncomingMessage): boolean {
  const origin = req.headers['origin'];
  if (!origin) return false;
  if (getAllowedOrigins().includes(origin)) return true;
  return isSameOrigin(req, origin);
}

const WS_LOOPBACK_IPS = ['127.0.0.1', '::1', '::ffff:127.0.0.1'];

// Mesma regra do middleware HTTP: conexão do próprio computador (loopback, sem
// cabeçalho de proxy) é confiável; via túnel (ngrok) exige o token na query
// (?token=), já que o WebSocket do browser não permite enviar headers.
function isWsAuthorized(req: http.IncomingMessage): boolean {
  const token = readConfig().apiAuthToken;
  if (token.length === 0) return true;
  const forwarded = req.headers['x-forwarded-for'] ?? req.headers['x-forwarded-host'];
  const isLocal = !forwarded && WS_LOOPBACK_IPS.includes(req.socket.remoteAddress ?? '');
  if (isLocal) return true;
  const provided = new URL(req.url ?? '', 'http://localhost').searchParams.get('token') ?? '';
  return (
    provided.length === token.length &&
    crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(token))
  );
}

function trackConnection(ip: string, ws: WebSocket): boolean {
  const current = connectionsByIp.get(ip) ?? 0;
  if (current >= MAX_CONNECTIONS_PER_IP) return false;
  connectionsByIp.set(ip, current + 1);
  ws.on('close', () => {
    const count = connectionsByIp.get(ip) ?? 1;
    if (count <= 1) connectionsByIp.delete(ip);
    else connectionsByIp.set(ip, count - 1);
  });
  return true;
}

function handleConnection(
  ws: WebSocket,
  req: http.IncomingMessage,
  notificationService: NotificationService,
): void {
  if (!isOriginAllowed(req)) {
    ws.close(4003, 'Forbidden origin');
    return;
  }
  if (!isWsAuthorized(req)) {
    ws.close(4001, 'Unauthorized');
    return;
  }
  const ip = getClientIp(req);
  if (!trackConnection(ip, ws)) {
    ws.close(4029, 'Too many connections from this IP');
    return;
  }
  notificationService.addConnection(ws);
  console.log(`[ws] cliente conectado ip=${ip}`);
  ws.on('close', () => console.log(`[ws] cliente desconectado ip=${ip}`));
}

export async function setupWebSocketServer(
  app: ClaudeCodeApiApplication,
  httpServer: http.Server,
): Promise<void> {
  const notificationService = await app.get(NOTIFICATION_SERVICE);

  const wss = new WebSocketServer({server: httpServer, path: '/ws'});
  wss.on('connection', (ws: WebSocket, req: http.IncomingMessage) => {
    handleConnection(ws, req, notificationService);
  });

  console.log('WebSocket server listening on path /ws');
}
