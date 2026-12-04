// © 2026 Programs For You. All rights reserved.
// ─────────────────────────────────────────────────────────────
//  Site settings. Change something here and every page updates.
// ─────────────────────────────────────────────────────────────

export const SITE = {
  name: 'Programs For You',
  domain: 'programsforyou.com',
  url: 'https://programsforyou.com',
  // The email people use to contact you. Change it to a real inbox you check.
  contactEmail: 'contact@programsforyou.com',
  // Turn on after you get the $99/year Apple Developer account.
  appleSignIn: false,
};

// Your apps. Each one has a Mac download, plus a Windows download in `windows`.
// On Windows, all three are in one app: Programs For You for Windows (WINDOWS_APP, below).
const IN_WINDOWS_APP = { status: 'available', version: '1.1.0', requires: 'Windows 10 or 11, inside Programs For You for Windows' };
// When an app is ready (or updated):
//   1. Put its .zip file in website/downloads/ (apps/build.sh does this)
//   2. Change status to 'available' and fill in version, file, and size.
//   3. history = the Mac update notes, newest first: what each version FIXED and what it ADDED (short, plain words).
//      apps/release.sh adds one for every update. They show on the app pages, the Downloads page, the update
//      window, and the app's What's New card after it updates. /updates.json is made from this list by
//      tools/build_pages.py. (Windows versions don't get these updates, so the notes are Mac only.)
export const APPS = [
  {
    id: 'school-schedule',
    name: 'School Schedule',
    blurb: 'Always know what period it is, how many minutes are left, and what homework is due.',
    icon: '/assets/img/school-schedule.svg',
    page: '/school-schedule',
    status: 'available',
    // School Schedule is part of Programs For You (in the app it's the School Calendar tab): this downloads that one app.
    version: '1.1.1',
    file: '/downloads/ProgramsForYou-Mac-1.1.1.zip',
    size: '5.2 MB',
    history: [
      { version: '1.1.1', fixed: '', added: 'Sign in with Google (optional, at the bottom of the sidebar), so your school setup and Schoology link come with you to another computer. Import your schedule from a screenshot, a new Settings window, and School Calendar widgets for your desktop.' },
      { version: '1.0.0', fixed: 'Uses much less battery: the class countdown updates once a minute instead of every second.', added: 'Programs For You 1.0.0, for Mac and Windows: one icon with School Schedule, Email Assistant, and Screen Assistant inside. A new look that matches programsforyou.com, with Dark, Light, and five accent colors. School Calendar: type each class once, minis, your Schoology calendar for days off, a class bar in the corner, quick-note homework, and a study plan.' },
    ],
    requires: 'macOS 14 Sonoma or newer, on a Mac with Apple silicon or Intel',
    windows: IN_WINDOWS_APP,
  },
  {
    id: 'email-assistant',
    name: 'Email Assistant',
    blurb: 'Once a day, a little card sums up your email and helps you reply with one click.',
    icon: '/assets/img/email-assistant.svg',
    page: '/email-assistant',
    status: 'available',
    // Email Assistant is part of Programs For You now: this downloads that one app.
    version: '1.1.1',
    file: '/downloads/ProgramsForYou-Mac-1.1.1.zip',
    size: '5.2 MB',
    history: [
      // label: shown instead of "Version 1.0.0", since this is the Programs For You version, not the old Email Assistant one.
      { version: '1.0.0', label: 'Programs For You 1.0.0', fixed: '', added: 'Email Assistant is now inside Programs For You, for Mac and Windows: one icon with School Schedule, Email Assistant, and Screen Assistant inside. A new look that matches programsforyou.com, with Dark, Light, and five accent colors.' },
      { version: '1.2.3', fixed: 'It now opens with a welcome card instead of Settings when you haven’t added an email yet.', added: 'On screen: open any email, even school email, and it reads that email and writes replies for you to copy and paste. Settings now say clearly that the daily summary works with personal email only.' },
    ],
    requires: 'macOS 26 Tahoe or newer · Mac with Apple silicon (M1 or later)',
    windows: IN_WINDOWS_APP,
  },
  {
    id: 'screen-assistant',
    name: 'Screen Assistant',
    blurb: 'Press Option-Space and a personal assistant looks at your screen to summarize, explain, make to-dos, or quiz you.',
    icon: '/assets/img/screen-assistant.svg',
    page: '/screen-assistant',
    status: 'available',
    // Screen Assistant is part of Programs For You now: this downloads that one app.
    version: '1.1.1',
    file: '/downloads/ProgramsForYou-Mac-1.1.1.zip',
    size: '5.2 MB',
    history: [
      // label: shown instead of "Version 1.0.0", since this is the Programs For You version, not the old Screen Assistant one.
      { version: '1.0.0', label: 'Programs For You 1.0.0', fixed: '', added: 'Screen Assistant is now inside Programs For You, for Mac and Windows: one icon with School Schedule, Email Assistant, and Screen Assistant inside. A new look that matches programsforyou.com, with Dark, Light, and five accent colors.' },
      { version: '1.1.2', fixed: 'Automatic updates are more reliable: they also check right after your Mac wakes up.', added: 'If the app is running from your Downloads folder, it offers to move itself to Applications so it can keep updating.' },
    ],
    requires: 'macOS 26 Tahoe or newer · Mac with Apple silicon (M1 or later)',
    windows: IN_WINDOWS_APP,
  },
];

// The Mac app: one download with School Schedule, Email Assistant, and Screen Assistant inside.
// Shown near the top of the home page (#download). For a new version: build it with apps/build.sh hub on the Mac
// that has the Programs For You signing certificate, put the .zip in static/downloads/, then change version,
// file, and size here. Only ever link a build signed with the certificate (never a test build).
// Countdown on the School Schedule page. Change `at` (with a timezone offset) to move the launch time.
export const SCHEDULE_LAUNCH = {
  version: '1.0.0',
  at: '2026-11-29T18:00:00-05:00',
  label: 'Sunday, November 29 at 6:00 PM Eastern',
};

// Mac version 1.1.1 (Dec 4, 2026): Google sign-in. 1.1.1 because Macs had a 1.1.0 from Nov 23 to 29, and Check for
// Updates only moves to higher numbers. ProgramsForYou-1.0.0.zip is the OLDER 1.0.0 (old certificate): keep it,
// the bridges and the programs-for-you update key use it.
export const MAC_APP = {
  id: 'programs-for-you',
  name: 'Programs For You for Mac',
  status: 'available',   // 'available' or 'coming-soon'
  version: '1.1.1',
  file: '/downloads/ProgramsForYou-Mac-1.1.1.zip',
  size: '5.2 MB',
  icon: '/favicon.svg',
  requires: 'macOS 14 Sonoma or newer, on Apple silicon or Intel. Email Assistant and Screen Assistant need macOS 26 Tahoe on a Mac with Apple silicon (M1 or later).',
};

// The Windows app: School Schedule, plus Email Assistant and Screen Assistant through Microsoft Copilot (free on
// Windows 11, no API key). Built from apps/Windows with `npm run dist`: one installer per kind of PC (open it and it
// installs and opens the app). They're about 85 MB each, too big for static/downloads (Cloudflare allows 25 MB a
// file), so they're attached to a GitHub release on the public website repo (tag windows-<version>). For a new
// version: build it, make a new release with both installers, then change version, the two file links, and the sizes
// here. It isn't code-signed, so Windows shows a SmartScreen warning.
const WIN_RELEASE = 'https://github.com/Programs-For-You/website/releases/download/windows-1.1.0';
export const WINDOWS_APP = {
  id: 'programs-for-you-windows',
  name: 'Programs For You for Windows',
  status: 'available',   // 'available' or 'coming-soon'
  version: '1.1.0',
  fileX64: `${WIN_RELEASE}/ProgramsForYou-Windows-1.1.0-x64-Setup.exe`,
  fileArm64: `${WIN_RELEASE}/ProgramsForYou-Windows-1.1.0-arm64-Setup.exe`,
  size: '110 MB',
  sizeArm64: '110 MB',
  requires: 'Windows 10 or 11, on Intel, AMD, or ARM. Email Assistant and Screen Assistant use Microsoft Copilot, which is free on Windows 11.',
};

// TI-84 Evo calculator games (Python). They say "Coming soon" until their status is 'available'.
// To release one: copy its .py file from calculator/games/ into website/downloads/, then change
// status to 'available'. (Or ask Claude to release it.)
export const GAMES = [
  {
    id: 'gridpop',
    name: 'Grid Pop',
    blurb: 'Drop shapes on the 8 by 8 board and fill whole rows or columns to clear them. Clear several at once for big points.',
    icon: '/assets/img/gridpop.svg',
    page: '/ti-84-evo-games',
    status: 'available',
    file: '/downloads/GRIDPOP.py',
    size: '9 KB',
    requires: 'TI-84 Evo (Python)',
  },
  {
    id: 'blockbop',
    name: 'Block Bop',
    blurb: 'Bounce the ball off your paddle to break every brick. Silver bricks take two hits.',
    icon: '/assets/img/blockbop.svg',
    page: '/ti-84-evo-games',
    status: 'available',
    file: '/downloads/BLOCKBOP.py',
    size: '11 KB',
    requires: 'TI-84 Evo (Python)',
  },
  {
    id: 'blackjack',
    name: 'Blackjack',
    blurb: 'Beat the dealer to 21 without going over. Bet your chips, hit, stand, or double down.',
    icon: '/assets/img/blackjack.svg',
    page: '/ti-84-evo-games',
    status: 'available',
    file: '/downloads/BLACKJAK.py',
    size: '8 KB',
    requires: 'TI-84 Evo (Python)',
  },
];
