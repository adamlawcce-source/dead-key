// Dead Key — Morse tables (derived from morse-tables.json, do not edit by hand)
// Source: morse-tables.json v1.0.0, Latin ITU + digits + punctuation only (Slice 1)

const MORSE_TABLES = {
  "latin": {
    "A": ".-", "B": "-...", "C": "-.-.", "D": "-..", "E": ".",
    "F": "..-.", "G": "--.", "H": "....", "I": "..", "J": ".---",
    "K": "-.-", "L": ".-..", "M": "--", "N": "-.", "O": "---",
    "P": ".--.", "Q": "--.-", "R": ".-.", "S": "...", "T": "-",
    "U": "..-", "V": "...-", "W": ".--", "X": "-..-", "Y": "-.--",
    "Z": "--.."
  },
  "digits": {
    "0": "-----", "1": ".----", "2": "..---", "3": "...--",
    "4": "....-", "5": ".....", "6": "-....", "7": "--...",
    "8": "---..", "9": "----."
  },
  "punctuation": {
    ".": ".-.-.-", ",": "--..--", "?": "..--..", "'": ".----.",
    "!": "-.-.--", "/": "-..-.", "(": "-.--.", ")": "-.--.-",
    "&": ".-...", ":": "---...", ";": "-.-.-.", "=": "-...-",
    "+": ".-.-.", "-": "-....-", "_": "..--.-", "\"": ".-..-.",
    "$": "...-..-", "@": ".--.-."
  },
  "timing_defaults_ms": {
    "dot_dash_threshold": 300,
    "letter_gap": 700,
    "word_gap": 1500
  }
};

// Build a reverse lookup: code → character (Latin + digits + punctuation)
const MORSE_DECODE = {};

function buildDecodeTable() {
  const sections = ["latin", "digits", "punctuation"];
  for (const section of sections) {
    for (const [char, code] of Object.entries(MORSE_TABLES[section])) {
      MORSE_DECODE[code] = char;
    }
  }
}

buildDecodeTable();
