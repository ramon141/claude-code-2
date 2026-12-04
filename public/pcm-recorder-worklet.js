// Entrega as amostras do microfone (canal 0) para a thread principal.
class PcmRecorderProcessor extends AudioWorkletProcessor {
  process(inputs) {
    const channel = inputs[0]?.[0]
    if (channel) this.port.postMessage(channel.slice())
    return true
  }
}

registerProcessor('pcm-recorder', PcmRecorderProcessor)
