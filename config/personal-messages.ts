/**
 * Recovered & preserved written personal messages from Rishii's recorded
 * messages and framed printed birthday letter — never replaced with generic quotes.
 */

export interface RecoveredMessageSection {
  id: string;
  videoKey?: string;
  eyebrow: string;
  title: string;
  paragraphs: string[];
  highlight?: string;
}

export const printedBirthdayLetter = {
  eyebrow: "Printed & Framed Birthday Letter · 25 December 2026",
  title: "My Dearest River, My Pumpkin, My Strawberry",
  salutation: "My dearest River,",
  paragraphs: [
    "Happy Birthday, my Pumpkin, my Strawberry ❤️",
    "Today is so special, because it's the day the world was blessed with someone as rare, kind, intelligent and beautiful as you. Thank you for being you — for your warmth, your strength, your dreams, your honesty, and for always making my world feel a little brighter, no matter the distance between us.",
    "I truly admire the way you balance so much — your passion for law, your dedication, your compassion, and the way you care about the people around you. You inspire me, challenge me, and help me grow into a better version of myself, every single day.",
    "Even though we are miles apart, you are always so close to my heart. You're not just my love, you're my peace, my safe space, my motivation, and my favourite person in this world.",
    "On your birthday, I wish you endless happiness, good health, success in your career, more travel, more adventures, and everything your heart desires. May this new year of your life bring you closer to all your dreams — and to us, to our future, together. ❤️",
    "Just remember, no matter how busy life gets, or how far we are, I'm always here — cheering for you, caring for you, supporting you, and loving you... a little more, every single day."
  ],
  turkishSignoff: "Seni seviyorum, Honey ❤️",
  signature: "With all my love,\nRishii ❤️"
};

export const recoveredWrittenMessages: RecoveredMessageSection[] = [
  {
    id: "intro-commitments",
    videoKey: "vid-msg-intro",
    eyebrow: "What Love Means to Me",
    title: "My Promises and Commitment",
    paragraphs: [
      "I wrote these messages especially for you and recorded them separately, each expressing a different feeling and having its own purpose. Honestly, sometimes I don't know exactly how to put my feelings into words.",
      "For me, love is care, responsibility, commitment, and actions. It is standing by someone, fighting for what matters, and choosing that person even when things aren't easy.",
      "Love isn't always easy, but for me love is everything worth fighting for — and you are the person I want to share that love with."
    ],
    highlight: "I always pray for you, and I love you."
  },
  {
    id: "good-morning-wishes",
    videoKey: "vid-msg-1",
    eyebrow: "Good Morning & Birthday Wishes",
    title: "A Birthday Wish From My Heart",
    paragraphs: [
      "Good morning to the most beautiful woman in my life — my everything and my soulmate. First of all, Happy Birthday my love.",
      "Ever since you came into my life, you have occupied a place in my heart that nobody else could ever take. You are not just someone I love — in my heart, you have become part of my family. I already imagine you as my life partner and the person I want beside me through every chapter of life.",
      "I cannot predict the future, but I can promise that if we choose each other, I will keep showing up — caring for you, respecting you, understanding you, and doing my best for us. My family also sends you their warmest birthday wishes."
    ],
    highlight: "I want to spend my entire life with you."
  },
  {
    id: "everything-i-love",
    videoKey: "vid-msg-2",
    eyebrow: "All the Reasons I Love You",
    title: "Everything I Love About You",
    paragraphs: [
      "Every little thing about you — your beautiful eyes, your cute little nose, your lovely smile, those sharp looks, your hairstyle, your attitude, your sweetness, your craziness, and even the little details you probably don't notice about yourself.",
      "I still remember your childhood pictures — you looked absolutely adorable. It isn't just your beauty; it is your personality, your expressions, your little habits, and the way you carry yourself.",
      "If the entire world stood in front of me and I had to choose someone, I would still choose you — because my heart has already found the person it wants. Among all the beautiful things in this world, you will always be my favourite: my Strawberry, Berry, Pumpkin, Chili, Pepper, Boompala, Magnolia, Irmak."
    ],
    highlight: "I love every little version of you."
  },
  {
    id: "feelings-and-truth",
    videoKey: "vid-msg-3",
    eyebrow: "Honesty From Deep Inside",
    title: "My Love, My Feelings, My Truth",
    paragraphs: [
      "Please never misunderstand my silence as a lack of love. Even when I hold myself back, I still check my phone hoping to see your notification and missing our conversations more than I can explain.",
      "A relationship cannot live on one person's effort alone — I will keep trying, and what I treasure most is communication, trust, affection, and clarity between us.",
      "My feelings and intentions are clear: I want you in my future. I want to build a life with you, share responsibilities, celebrate little moments, and grow old together."
    ],
    highlight: "Look at everything created here and remember the time, care, and love behind every piece."
  },
  {
    id: "dreams-of-future",
    videoKey: "vid-msg-5",
    eyebrow: "Looking Ahead Together",
    title: "My Dreams of Forever With You",
    paragraphs: [
      "I have prayed to God again and again for a beautiful future for both of us. Somewhere in my heart, I truly believe that one day we will be together — building our own little world forever and always.",
      "We will have our own family, our little home, our kids — and all those funny little names waiting for them: Chili, Pepper, Cutie, Sweetie, Jam, Shree, Little River.",
      "I have so many dreams, stories, and quiet moments I want to share beside you someday. Love isn't always easy, yes — but I love you, and I will always be with you. That's my promise."
    ],
    highlight: "Someday, all our prayers and little dreams together."
  },
  {
    id: "final-wish-note",
    videoKey: "vid-msg-6",
    eyebrow: "Closing Birthday Blessing",
    title: "One Last Birthday Wish, My Love",
    paragraphs: [
      "Everything I have written today comes straight from my heart. I genuinely wish to see you happy, smiling, healthy, and successful.",
      "Happy birthday to the most beautiful girl in the world, with lots of love and birthday wishes from my entire family too.",
      "Whatever cute name I call you — Strawberry, Berry, Cherry, Magnolia, Pumpkin, Boompala, Irmak — my feelings never change. You will always be my favourite person."
    ],
    highlight: "Seni seviyorum, Honey."
  }
];
