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
    title: "Happy Birthday Morning, My Love",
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
    eyebrow: "With Love & Family Blessings",
    title: "A Birthday Wish From My Heart",
    paragraphs: [
      "Everything I have written today comes straight from my heart. I genuinely wish to see you happy, smiling, healthy, and successful.",
      "Happy birthday to the most beautiful girl in the world, with lots of love and birthday wishes from my entire family too.",
      "Whatever cute name I call you — Strawberry, Berry, Cherry, Magnolia, Pumpkin, Boompala, Irmak — my feelings never change. You will always be my favourite person."
    ],
    highlight: "Seni seviyorum, Honey."
  }
];

export interface PersonalHeartNoteSection {
  heading?: string;
  paragraphs: string[];
}

export const personalHeartNote = {
  title: "A Personal Note from My Heart",
  subtitle: "Something I want you to remember, River.",
  salutation: "Hey River,",
  sections: [
    {
      paragraphs: [
        "Before anything else, I want you to know three things: **I love you deeply, I trust you completely, and I believe that you love me just as deeply.** I know you care about me, and I never want you to feel that I question your feelings or the place you have in my heart.",
        "I know some of the videos you are going to watch might feel emotional. Some might make you smile, some might make you think, and some might reveal feelings that I have been carrying inside for a long time. I want you to understand something: those videos are not demands, complaints or expectations placed upon you. They are simply my feelings, expressed in the most honest way I could.",
        "Sometimes, there are things that are difficult to explain through ordinary chats. Sometimes, even when you have a thousand things in your heart, you cannot find the right words. That's why I made this entire experience. I wanted you to see a side of me that perhaps I haven't always been able to express properly."
      ]
    },
    {
      heading: "My Trust in You",
      paragraphs: [
        "River, I trust you. And I want that trust to remain something beautiful between us, something we both protect with honesty, understanding and care.",
        "I've chosen you for my life, and I don't see someone else taking your place. I'm not saying this to make you feel responsible for my happiness. I'm saying it because that's genuinely how I feel. When I imagine my future, you're the person I want beside me.",
        "I don't mind proving my love a thousand times if that's what it takes. I don't mind making efforts, explaining myself, learning, improving or finding new ways to make you feel loved. Love isn't about keeping a count of who did more. It's about showing up for each other, even when things aren't always easy.",
        "But sometimes, I do feel that I'm putting so much of myself into something and still struggling to see the closeness I wish we could share. It's not that I expect an immediate result or that I want you to change overnight. It's simply that sometimes I miss you, I miss our conversations, and I wish we had more moments together.",
        "I hope you understand the difference."
      ]
    },
    {
      heading: "These Memories Are More Than Photographs",
      paragraphs: [
        "Whenever you feel that perhaps I don't love you as much as I used to, I want you to come back to this website.",
        "Look at these photographs again. Watch these videos again. Read these messages again.",
        "Not because I want you to measure my love through the number of things I've created, but because I want you to remember the feelings behind them.",
        "This website is not just a collection of memories. It's a collection of emotions, thoughts, little details, unspoken feelings and moments that I couldn't fully represent through ordinary conversations.",
        "I took time out of my days, collected things, arranged memories, recorded videos, wrote messages and brought everything together because I wanted to give you something that feels personal.",
        "Some things might make you emotional. Some might make you laugh. Some might make you think about us. And that's okay. I want you to experience all of it in your own way.",
        "I hope that someday, when we are finally together, you'll understand even more about the effort, patience and love that went into all these little things."
      ]
    },
    {
      heading: "I Know I'm Not Perfect",
      paragraphs: [
        "I know I have my imperfections. I make mistakes, sometimes I overthink, sometimes I struggle to express myself, and sometimes I don't communicate things in the best possible way.",
        "There was also that incident I mentioned in one of my videos. It affected the way I express certain feelings, and perhaps I've become a little less expressive in some ways.",
        "But please don't confuse a change in how I express love with a change in how much I love you.",
        "My feelings haven't disappeared. My intentions haven't changed. I still care about your happiness, your comfort, your dreams and everything that matters to you.",
        "Whenever something happens and I realise that I've hurt you, even unintentionally, I feel guilty. I keep thinking about what I could have done differently. I never want to be the reason you feel unwanted or unimportant.",
        "I'm human, River. I'll make mistakes sometimes, but I also want to learn from them. I want to become a better partner, not just through promises but through my actions.",
        "And I hope we can both have that understanding for each other."
      ]
    },
    {
      heading: "One Thing We Both Need: Time",
      paragraphs: [
        "There's something I genuinely want us to understand.",
        "**Love needs time, attention and presence.**",
        "I don't think we can truly understand each other if we only get to talk occasionally or exchange a few messages whenever we find a moment.",
        "I want us to have those long conversations where we forget about the time. I want to know how your day went, what made you happy, what annoyed you, what you're thinking about, what you're planning and even the smallest, most ordinary things happening in your life.",
        "I want to share those things with you too.",
        "I want video calls, spontaneous conversations, silly jokes, serious discussions, little updates and those moments when neither of us has anything particularly important to say, but we still enjoy being together.",
        "Distance is already difficult. We shouldn't let a lack of time make that distance feel even bigger.",
        "I'm not asking you to be available every second. I understand that you have your own responsibilities, work, commitments and personal space. I respect that.",
        "I simply want us to consciously make time for each other. Even small, consistent moments can mean so much when two people genuinely want to stay connected.",
        "Because the more time we spend together, the more we understand each other's personalities, emotions, expectations and ways of expressing love.",
        "I want us to keep discovering each other, even after all this time."
      ]
    },
    {
      heading: "I Want to Keep Choosing You",
      paragraphs: [
        "I don't know exactly what life has planned for us. I don't know how many challenges we'll face, how much patience we'll need or how long the distance will remain between us.",
        "But I know what I want.",
        "I want to keep choosing you.",
        "I want to work towards the day when we don't have to calculate time zones just to find a moment to talk. When we can sit together, share our everyday lives, laugh about silly things and create memories without a screen between us.",
        "I hope we get that opportunity someday. I genuinely look forward to meeting you, spending time with you and experiencing all those little things that we've only imagined until now.",
        "And until that day comes, I want us to keep building our relationship with trust, honesty, patience and effort.",
        "Please never feel that you have to be perfect for me. I don't need perfection. I need honesty, communication, understanding and two people who are willing to keep trying."
      ]
    },
    {
      heading: "One Last Thing, My River",
      paragraphs: [
        "I don't know what love has meant in every chapter of your life, or what kind of love you have experienced before.",
        "But I want you to experience something genuine with me. Something where you feel safe to be yourself, where you can speak openly, where your feelings matter, where mistakes can be discussed and where both people continue to make an effort.",
        "I don't want to love you only through beautiful words. I want to show it through the little things, the difficult days, the patience, the promises I keep and the future I hope we build together.",
        "And if there's ever a moment when you wonder whether I still love you, remember this: **I'm still here, still choosing you, still believing in us and still wanting to make things work.**",
        "You are not just someone I have memories with. You're someone I want to make many more memories with.",
        "Thank you for being River. Thank you for the happiness you've brought into my life. And thank you for being someone I can love this deeply.",
        "I hope this little world I've created reminds you of something that words sometimes fail to explain.",
        "**I love you. I trust you. I believe in us. And I want us to keep growing together.**"
      ]
    }
  ] as PersonalHeartNoteSection[],
  closing: {
    line1: "With all my love,",
    line2: "Your Rishii",
    turkish: "Seni seviyorum, honey.",
    forever: "Forever yours,",
    signed: "Your Rishii.",
    affectionate: "YOUR CUPCAKE SWEET PIE CUTE PIE"
  }
};
