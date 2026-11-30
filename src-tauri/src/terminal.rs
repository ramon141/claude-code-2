use std::collections::HashMap;
use std::io::{Read, Write};
use std::sync::Mutex;
use std::thread;

use portable_pty::{native_pty_system, Child, CommandBuilder, MasterPty, PtySize};
use serde::Serialize;
use tauri::ipc::Channel;
use tauri::State;

const READ_BUFFER_SIZE: usize = 8192;
const TERM_VALUE: &str = "xterm-256color";
const DEFAULT_LANG: &str = "en_US.UTF-8";
const NOT_FOUND_ERROR: &str = "Terminal não encontrado";

#[derive(Clone, Serialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum TerminalEvent {
    Data { bytes: Vec<u8> },
    Exit,
}

struct Terminal {
    master: Box<dyn MasterPty + Send>,
    writer: Box<dyn Write + Send>,
    child: Box<dyn Child + Send + Sync>,
}

impl Drop for Terminal {
    fn drop(&mut self) {
        let _ = self.child.kill();
        let _ = self.child.wait();
    }
}

#[derive(Default)]
pub struct Terminals(Mutex<HashMap<String, Terminal>>);

impl Terminals {
    fn with<T>(
        &self,
        id: &str,
        action: impl FnOnce(&mut Terminal) -> Result<T, String>,
    ) -> Result<T, String> {
        let mut map = self.0.lock().map_err(|e| e.to_string())?;
        let terminal = map.get_mut(id).ok_or_else(|| NOT_FOUND_ERROR.to_string())?;
        action(terminal)
    }
}

fn pty_size(cols: u16, rows: u16) -> PtySize {
    PtySize { cols, rows, pixel_width: 0, pixel_height: 0 }
}

fn shell_command(cwd: &str) -> CommandBuilder {
    #[cfg(target_os = "windows")]
    let mut command = CommandBuilder::new("powershell.exe");

    // Shell de login: no macOS o app gráfico não herda o PATH do usuário.
    #[cfg(not(target_os = "windows"))]
    let mut command = {
        let shell = std::env::var("SHELL").unwrap_or_else(|_| "/bin/sh".to_string());
        let mut command = CommandBuilder::new(shell);
        command.arg("-l");
        command
    };

    command.cwd(cwd);
    command.env("TERM", TERM_VALUE);
    if std::env::var_os("LANG").is_none() {
        command.env("LANG", DEFAULT_LANG);
    }
    command
}

fn spawn_terminal(cwd: &str, size: PtySize) -> Result<(Terminal, Box<dyn Read + Send>), String> {
    if !std::path::Path::new(cwd).is_dir() {
        return Err(format!("A pasta \"{cwd}\" não existe"));
    }
    let pair = native_pty_system().openpty(size).map_err(|e| e.to_string())?;
    let child = pair.slave.spawn_command(shell_command(cwd)).map_err(|e| e.to_string())?;
    let reader = pair.master.try_clone_reader().map_err(|e| e.to_string())?;
    let writer = pair.master.take_writer().map_err(|e| e.to_string())?;
    Ok((Terminal { master: pair.master, writer, child }, reader))
}

fn forward_output(mut reader: Box<dyn Read + Send>, on_event: Channel<TerminalEvent>) {
    thread::spawn(move || {
        let mut buffer = [0u8; READ_BUFFER_SIZE];
        while let Ok(length @ 1..) = reader.read(&mut buffer) {
            let bytes = buffer[..length].to_vec();
            if on_event.send(TerminalEvent::Data { bytes }).is_err() {
                return;
            }
        }
        let _ = on_event.send(TerminalEvent::Exit);
    });
}

#[tauri::command]
pub fn terminal_open(
    terminals: State<'_, Terminals>,
    id: String,
    cwd: String,
    cols: u16,
    rows: u16,
    on_event: Channel<TerminalEvent>,
) -> Result<(), String> {
    let (terminal, reader) = spawn_terminal(&cwd, pty_size(cols, rows))?;
    forward_output(reader, on_event);
    // Substitui (e encerra) um shell órfão deixado por um reload da interface.
    terminals.0.lock().map_err(|e| e.to_string())?.insert(id, terminal);
    Ok(())
}

#[tauri::command]
pub fn terminal_write(terminals: State<'_, Terminals>, id: String, data: String) -> Result<(), String> {
    terminals.with(&id, |terminal| {
        terminal.writer.write_all(data.as_bytes()).map_err(|e| e.to_string())
    })
}

#[tauri::command]
pub fn terminal_resize(
    terminals: State<'_, Terminals>,
    id: String,
    cols: u16,
    rows: u16,
) -> Result<(), String> {
    terminals.with(&id, |terminal| {
        terminal.master.resize(pty_size(cols, rows)).map_err(|e| e.to_string())
    })
}

#[tauri::command]
pub fn terminal_close(terminals: State<'_, Terminals>, id: String) -> Result<(), String> {
    terminals.0.lock().map_err(|e| e.to_string())?.remove(&id);
    Ok(())
}
