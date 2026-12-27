/** Only one thing makes noise at a time: whoever takes ownership silences the other. */
export const useAudioOwner = () => useState<'radio' | 'reel' | null>('audio-owner', () => null)
