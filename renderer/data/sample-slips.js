// Demo slips shown until the UI is wired to the autopass worker.
// A slip: { id, type: 'password' | 'note', title, subtitle, secret }
export const SAMPLE_SLIPS = [
  {
    id: '1',
    type: 'password',
    title: 'Proton Mail',
    subtitle: 'claire.vance@proton.me',
    secret: 'muffin-cedar-84-lantern'
  },
  {
    id: '2',
    type: 'password',
    title: 'GitHub Personal',
    subtitle: 'claire-dev',
    secret: 'ghp_93kL2xP7mQ4vZ8wN1r'
  },
  {
    id: '3',
    type: 'note',
    title: 'Passport & Recovery',
    subtitle: 'Travel backup note',
    secret: 'Issued Portland OR • Expires Oct 2031 • Backup code: 4829-1104'
  },
  {
    id: '4',
    type: 'password',
    title: 'Home Wi-Fi Router',
    subtitle: '192.168.1.1 (admin)',
    secret: 'SunlitPantry#2026'
  },
  {
    id: '5',
    type: 'note',
    title: 'Garage Keypad Code',
    subtitle: 'Home note',
    secret: 'Side door PIN: 7492# (spare key under terracotta pot)'
  }
]

export const SAMPLE_VAULT = {
  name: 'Family Pantry Jar',
  key: 'hk-8f2a-4c91-7b0e-d3a5',
  peerCount: 2
}
