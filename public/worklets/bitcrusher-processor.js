class BitcrusherProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      {
        name: 'bitDepth',
        defaultValue: 6,
        minValue: 1,
        maxValue: 16,
      },
      {
        name: 'frequencyReduction',
        defaultValue: 0.25,
        minValue: 0.02,
        maxValue: 1,
      },
    ];
  }

  constructor() {
    super();
    this._phase = 0;
    this._lastSampleValue = 0;
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0];
    const output = outputs[0];
    if (!input || !output) return true;

    const bitDepthArr = parameters.bitDepth;
    const freqRedArr = parameters.frequencyReduction;

    for (let ch = 0; ch < output.length; ch++) {
      const inChannel = input[ch] || input[0];
      const outChannel = output[ch];
      if (!inChannel || !outChannel) continue;

      for (let i = 0; i < outChannel.length; i++) {
        const bits = bitDepthArr.length > 1 ? bitDepthArr[i] : bitDepthArr[0];
        const step = Math.pow(0.5, bits);
        const freqRed =
          freqRedArr.length > 1 ? freqRedArr[i] : freqRedArr[0];

        this._phase += freqRed;
        if (this._phase >= 1.0) {
          this._phase -= 1.0;
          this._lastSampleValue =
            step * Math.floor(inChannel[i] / step + 0.5);
        }
        outChannel[i] = this._lastSampleValue;
      }
    }
    return true;
  }
}

registerProcessor('soundkit-bitcrusher', BitcrusherProcessor);
