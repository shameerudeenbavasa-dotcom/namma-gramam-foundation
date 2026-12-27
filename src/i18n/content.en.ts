export interface Leader {
  name: string;
  role: string;
  initials: string;
  bio?: string;
  /** Address of the photograph. */
  photo?: string;
}

/**
 * English website copy, taken word-for-word from
 * "Website Content & Structure – Final Development Brief".
 *
 * content.ta.ts must have exactly the same shape (TypeScript enforces this),
 * so both languages always have every section. Ids and numbers must match too.
 */
export const en = {
  common: {
    skipToContent: 'Skip to main content',
    homeLabel: 'Namma Gramam Foundation — Home',
    logoAlt: 'Namma Gramam Foundation — Namma Oor, Namma Uyir — official logo',
    primaryNavLabel: 'Primary navigation',
    mobileNavLabel: 'Mobile navigation',
    menuOpen: 'Open navigation menu',
    menuClose: 'Close navigation menu',
    languageLabel: 'Choose website language',
    topicsLabel: 'Topics',
    partnerCta: 'Partner with Us',
    focusAreas: 'Focus Areas',
    learnMore: 'Learn more',
    step: 'Step',
    prevStep: 'Previous step',
    nextStep: 'Next step',
    pendingBadge: 'To be published',
    registeredOffice: 'Registered Office',
    email: 'Email',
    phone: 'Phone',
    organisation: 'Organisation',
    draftNoticeBadge: '',
    draftNoticeText: '',
    loadError: {
      title: 'This page could not be loaded',
      text: 'The internet connection may have been interrupted. Please check it and try again.',
      button: 'Try again',
    },
    notFound: {
      title: 'We could not find this page',
      text: 'The address may have changed, or it may have been typed differently.',
      button: 'Go to the home page',
    },
  },

  nav: {
    about: 'About Us',
    initiatives: 'Our Initiatives',
    approach: 'Our Approach',
    change: 'Be a Part of Change',
    events: 'Events',
    stories: 'Stories',
    contact: 'Contact',
  },

  /** Short names of the topics listed under the main menu. Each id is the topic's place on its page. */
  menuTopics: {
    about: [
      { id: 'who-we-are', label: 'Who We Are' },
      { id: 'vision-mission', label: 'Vision & Mission' },
      { id: 'values', label: 'Our Values' },
      { id: 'leadership', label: 'Leadership' },
      { id: 'inspiring-leaders', label: 'Inspiring Leaders' },
    ],
    initiatives: [
      { id: 'education', label: 'Education & Youth' },
      { id: 'livelihood', label: 'Livelihood' },
      { id: 'community', label: 'Community' },
      { id: 'flagship', label: 'Flagship Initiatives' },
      { id: 'programs', label: 'Programs Conducted' },
    ],
    approach: [
      { id: 'six-steps', label: 'Six Steps' },
      { id: 'full-journey', label: 'Full Journey' },
      { id: 'get-involved', label: 'Get Involved' },
    ],
  },

  pageTitles: {
    home: 'Namma Gramam Foundation — Building Inclusive & Sustainable Rural Ecosystems',
    about: 'About Us — Namma Gramam Foundation',
    initiatives: 'Our Initiatives — Namma Gramam Foundation',
    approach: 'Our Approach — Namma Gramam Foundation',
    change: 'Be a Part of Change — Namma Gramam Foundation',
    volunteer: 'Volunteer Registration — Namma Gramam Foundation',
    events: 'Events — Namma Gramam Foundation',
    partners: 'Our Partners — Namma Gramam Foundation',
    stories: 'Stories — Namma Gramam Foundation',
    contact: 'Contact — Namma Gramam Foundation',
    impact: 'Impact & Transparency — Namma Gramam Foundation',
    privacy: 'Privacy Policy — Namma Gramam Foundation',
    terms: 'Terms & Conditions — Namma Gramam Foundation',
  },

  brand: {
    name: 'Namma Gramam Foundation',
    tagline: 'Building Inclusive & Sustainable Rural Ecosystems',
    taglineLine1: 'Building Inclusive & Sustainable',
    taglineLine2: 'Rural Ecosystems',
  },

  footer: {
    partners: 'Our Partners',
    quickLinks: 'Quick Links',
    additionalLinks: 'Additional Links',
    contact: 'Contact',
    impact: 'Impact & Transparency',
    privacy: 'Privacy Policy',
    terms: 'Terms & Conditions',
    rights: 'All Rights Reserved.',
  },

  /* ---------------------------------------------------------------- HOME */
  home: {
    hero: {
      welcome: 'Welcome to Namma Gramam Foundation',
      words: ['Rural', 'futures', 'are', 'built', 'together'],
      with: 'with',
      phrases: ['communities.', 'young people.', 'women.', 'every village.'],
      aria: 'Rural futures are built together, with communities, with young people, with women, with every village.',
      desc: 'Building inclusive & sustainable rural ecosystems. We listen to communities, connect people with opportunities, and work together towards sustainable rural development.',
    },
    about: {
      title: 'A community-centred approach to rural development.',
      link: 'More about us',
    },
    impact: { eyebrow: 'Our impact', title: 'What we have done together' },
    belief: { eyebrow: 'Our guiding belief' },
    pillars: {
      eyebrow: 'Our focus areas',
      title: 'Three connected strategic pillars',
      link: 'Explore our initiatives',
      concept: 'Three pillars, one shared future.',
      badge: 'Illustrative image',
      toggle: 'Explore focus areas',
      viewFull: 'View full pillar',
    },
    approach: {
      eyebrow: 'Our approach',
      title: 'From listening to action and follow-up',
      sub: 'Development should be shaped by community realities, not assumptions.',
      link: 'How we work',
    },
    work: {
      eyebrow: 'Our initiatives',
      title: 'Flagship initiatives',
      link: 'See our initiatives',
      nokTag: 'Existing initiative',
      nokCaption: 'Editorial illustration · Field photos to follow',
      nokDesc: 'A community storytelling initiative creating a platform for rural voices, local experiences, culture, youth perspectives and community conversations.',
      nokLink: 'Read the stories',
      nolTag: 'Proposed · concept & planning stage',
      nolDesc: 'Envisioned as a community-based learning, innovation and development initiative, with a long-term vision of an accessible Namma Oor Lab space in every village.',
      nolNote: 'Not yet an operational programme.',
    },
    partners: {
      eyebrow: 'Partnerships',
      titleStart: 'Let’s build rural futures',
      titleEm: 'together.',
      intro: 'NGF welcomes individuals and institutions who share an interest in inclusive and sustainable rural development. Partnerships can contribute knowledge, networks, resources and practical support.',
      button: 'Send a partnership enquiry',
    },
    ways: {
      eyebrow: 'Get involved',
      title: 'Ways to contribute',
      items: [
        { id: 'volunteer', title: 'Volunteering', text: 'Support community engagement and programme activities.' },
        { id: 'expertise', title: 'Knowledge & Expertise', text: 'Contribute professional knowledge, mentoring and subject expertise.' },
        { id: 'partner', title: 'Institutional Partnerships', text: 'Collaborate with schools, colleges, organisations and development institutions.' },
        { id: 'support', title: 'Activity-Based Support', text: 'Support specific programmes through financial or in-kind contributions.' },
        { id: 'collaborate', title: 'Programme Collaboration', text: 'Contribute to programme planning, implementation, documentation and learning.' },
      ],
      button: 'Register your interest as a volunteer →',
    },
    cta: {
      headingStart: 'Have an idea for your village?',
      headingEm: 'Let’s talk.',
      sub: 'Communities, institutions and individuals are welcome to reach out.',
      button: 'Contact us',
    },
  },

  /* ------------------------------------------------------------- ABOUT US */
  about: {
    header: {
      eyebrow: 'Who We Are',
      title: 'About Us',
      lead: 'A Section 8 non-profit organisation working towards inclusive and sustainable rural development.',
    },
    whoWeAre: {
      eyebrow: 'Who We Are',
      title: 'About Namma Gramam Foundation',
      paragraphs: [
        'Namma Gramam Foundation (NGF) is a Section 8 non-profit organisation working towards inclusive and sustainable rural development.',
        'We believe that meaningful development begins by understanding the needs, strengths and aspirations of people and communities.',
        'Our work focuses on strengthening individuals and communities through education, livelihood opportunities, health and wellbeing, social inclusion and sustainable community development.',
        'We aim to connect people with knowledge, skills, resources and meaningful partnerships to create opportunities for individuals and communities to learn, grow, participate and thrive.',
      ],
      imageAlt: 'Sunrise over village paddy fields, with schoolchildren walking together along a path',
    },
    vision: {
      title: 'Our Vision',
      text: 'To build inclusive, empowered and sustainable communities where every individual has equal opportunities to learn, grow, participate and thrive.',
    },
    mission: {
      title: 'Our Mission',
      text: 'To strengthen communities through education, youth development, livelihood opportunities, health and wellbeing, community participation and sustainable development by connecting people with knowledge, skills, resources and meaningful partnerships.',
    },
    belief: {
      title: 'Our Guiding Belief',
      paragraphs: [
        'Development should not be planned without understanding the people it is intended to serve.',
        'Communities should be heard, involved and respected as active participants in their own development.',
      ],
    },
    philosophy: {
      eyebrow: 'Our Guiding Philosophy',
      title: 'The Values We Stand For',
      paragraphs: [
        'At Namma Gramam Foundation, we believe that meaningful development is built through shared responsibility, community participation and equal opportunities.',
        'Our philosophy is rooted in the belief that communities should not simply receive development initiatives; they should actively participate in shaping their own futures.',
      ],
      values: ['Shared Responsibility', 'Community Participation', 'Equal Opportunities'],
      thirukkural: {
        verse: ['பகுத்துண்டு பல்லுயிர் ஓம்புதல் நூலோர்', 'தொகுத்தவற்றுள் எல்லாந் தலை.'],
        number: '322',
        meaning: 'Sharing what we have with others and caring for all living beings is among the highest virtues.',
        connection: 'At Namma Gramam Foundation, we believe in building inclusive communities where everyone has equal opportunities to learn, grow and thrive.',
      },
    },
    leadership: {
      eyebrow: 'Our Leadership',
      title: 'The People Behind Namma Gramam Foundation',
      intro: 'Namma Gramam Foundation is guided by a team committed to inclusive and sustainable rural development.',
      pendingNote: 'Photograph and biography will be published once approved.',
      people: [
        { name: 'Raman Govindan Metha', role: 'Founder & Managing Director', initials: 'RG' },
        { name: 'Mohamed Kalif Malim Nizamudeen', role: 'Director & Secretary', initials: 'MK' },
        { name: 'Praveen Kumar Chandrakumar', role: 'Director & Treasurer', initials: 'PK' },
      ] as Leader[],
    },
    inspire: {
      eyebrow: 'Inspiration',
      title: 'Leaders Who Inspire Change',
      paragraphs: [
        'Throughout history, individuals have contributed to transforming society through education, social reform, community leadership, economic empowerment and sustainable development.',
        'At Namma Gramam Foundation, we recognise and draw inspiration from individuals whose contributions have helped create more inclusive and empowered communities.',
        'This section celebrates both recognised visionaries and grassroots changemakers whose work reflects values connected to our mission.',
      ],
      categories: ['Historical Visionaries', 'Grassroots Changemakers'],
      pendingNote: 'The featured personalities and their biographies are being curated and will be published once approved.',
    },
    transparency: {
      title: 'Impact & Transparency',
      text: 'Read about our organisation details, governance, reports and verified programme updates.',
      cta: 'View Impact & Transparency',
    },
  },

  /* -------------------------------------------------------- INITIATIVES */
  pillars: [
    {
      id: 'education',
      number: '01',
      title: 'Education & Youth Development',
      intro: 'Creating opportunities for students and young people to learn, discover their potential and prepare for their future.',
      focusAreas: [
        'Career awareness and higher education guidance',
        'Life skills and leadership development',
        'Digital literacy and future readiness',
        'Learning support and exposure opportunities',
        'Youth participation and community leadership',
        'Emotional awareness and personal development',
      ],
      imageAlt: 'Rural students and young people learning together',
    },
    {
      id: 'livelihood',
      number: '02',
      title: 'Livelihood & Entrepreneurship',
      intro: 'Strengthening income opportunities, economic participation and livelihood development within rural communities.',
      focusAreas: [
        'Entrepreneurship awareness and development',
        'Women’s livelihood and economic empowerment',
        'Financial literacy',
        'Skill development and income-generation pathways',
        'Rural enterprise and livelihood promotion',
        'Connecting communities with relevant schemes, markets and resources',
      ],
      imageAlt: 'Rural entrepreneurs and livelihood activities',
    },
    {
      id: 'community',
      number: '03',
      title: 'Community Development & Wellbeing',
      intro: 'Strengthening communities and improving quality of life through community participation, health, wellbeing and sustainable development.',
      focusAreas: [
        'Community participation, empowerment and local leadership',
        'Physical health awareness and preventive health education',
        'Mental health awareness and emotional wellbeing',
        'Women’s, family and community wellbeing',
        'Social inclusion and equal opportunities',
        'Environmental sustainability and community resilience',
        'Connecting communities with relevant health services, professionals and support systems',
      ],
      imageAlt: 'Village-level community participation and engagement',
    },
  ],

  initiatives: {
    header: {
      eyebrow: 'Strategic Pillars',
      title: 'Our Initiatives',
      lead: 'Our initiatives are guided by three interconnected strategic pillars that shape our programme development, community engagement and partnerships.',
    },
    intro:
      'Through these focus areas, Namma Gramam Foundation works towards strengthening individuals, creating opportunities and supporting sustainable community development.',
    jumpLabel: 'Jump to',
    flagship: {
      programs: {
        title: 'Programs We Conducted',
        text: 'A look at the programs Namma Gramam Foundation has already organised with communities.',
        emptyNote: 'Programs will be listed here as NGF adds them.',
      },
      eyebrow: 'Flagship Initiatives',
      title: 'Our Flagship Initiatives',
      nok: {
        code: 'NOK',
        name: 'Namma Oor Kathai',
        status: 'Existing NGF initiative',
        heading: 'Every Village Has a Story. Every Voice Matters.',
        paragraphs: [
          'Namma Oor Kathai is a community storytelling initiative of Namma Gramam Foundation that creates a platform for rural voices, local experiences, culture, youth perspectives and community conversations.',
          'Through storytelling and community engagement, the initiative aims to bring forward the experiences, identities and perspectives of rural communities.',
        ],
        themes: ['Rural voices', 'Local experiences', 'Culture', 'Youth perspectives', 'Community conversations'],
        photosNote: 'Event photographs from Namma Oor Kathai will be added here.',
        storiesCta: 'Read stories',
      },
      nol: {
        code: 'NOL',
        name: 'Namma Oor Lab',
        status: 'Concept & planning stage — not yet operational',
        heading: 'Building Opportunities at the Heart of Every Village.',
        paragraphs: [
          'Namma Oor Lab is envisioned as a community-based learning, innovation and development initiative.',
          'Its long-term vision is to establish an accessible Namma Oor Lab space in every village to promote education, skills, entrepreneurship, health, wellbeing and community development.',
          'The initiative aims to create opportunities for people to learn, explore, collaborate and develop solutions based on their community needs.',
        ],
        illustrationLabel: 'Vision concept — illustration only. No Namma Oor Lab centre exists yet.',
        illustrationCentre: 'Namma Oor Lab',
        illustrationAreas: ['Education', 'Skills', 'Entrepreneurship', 'Health', 'Wellbeing', 'Community'],
      },
    },
  },

  /* ----------------------------------------------------------- APPROACH */
  approach: {
    header: {
      eyebrow: 'How We Work',
      title: 'Our Approach',
      lead: 'Development should be shaped by community realities, not assumptions.',
    },
    paragraphs: [
      'At Namma Gramam Foundation, we believe meaningful development begins by listening to people and understanding their needs, strengths and aspirations.',
      'Our approach moves from listening to practical action and continuous follow-up.',
    ],
    stepsTitle: 'Our Six-Step Approach',
    stepsHint: 'Select a step to explore',
    steps: [
      {
        number: '01',
        title: 'Listen',
        summary: 'Understand community needs, strengths and aspirations.',
        detail: 'We begin by listening to individuals and communities to understand their experiences, priorities and expectations.',
      },
      {
        number: '02',
        title: 'Identify',
        summary: 'Recognise local challenges, opportunities and available resources.',
        detail: 'We identify the needs, existing strengths, opportunities and resources within the community.',
      },
      {
        number: '03',
        title: 'Design',
        summary: 'Develop relevant activities and programmes based on identified needs.',
        detail: 'We work towards designing practical and relevant programmes that respond to the realities of the community.',
      },
      {
        number: '04',
        title: 'Connect',
        summary: 'Bring together institutions, professionals, experts and resource partners.',
        detail: 'We connect communities with the knowledge, expertise, institutions and resources required to support development.',
      },
      {
        number: '05',
        title: 'Participate',
        summary: 'Encourage community members to actively participate in the development process.',
        detail: 'We believe communities should be active contributors and participants in shaping their own development.',
      },
      {
        number: '06',
        title: 'Learn & Follow Up',
        summary: 'Document activities, collect feedback, understand outcomes and identify next steps.',
        detail: 'We learn from implementation, gather feedback and follow up to understand outcomes and identify opportunities for improvement.',
      },
    ],
    overviewTitle: 'The full journey at a glance',
    cta: {
      title: 'Work with communities, not for them.',
      text: 'If this way of working resonates with you, there are many ways to be part of it.',
      button: 'Be a Part of Change',
    },
  },

  /* ------------------------------------------------- BE A PART OF CHANGE */
  change: {
    header: {
      eyebrow: 'Get Involved',
      title: 'Be a Part of Change',
      lead: 'Meaningful community development happens when people come together and contribute their knowledge, skills, time and resources.',
    },
    intro:
      'Namma Gramam Foundation welcomes individuals, professionals, institutions and organisations who share an interest in inclusive and sustainable development.',
    waysLabel: 'There are different ways to become part of our journey.',
    ways: [
      { id: 'volunteer', label: 'Volunteer' },
      { id: 'expertise', label: 'Share Expertise' },
      { id: 'partner', label: 'Partner' },
      { id: 'support', label: 'Support' },
      { id: 'collaborate', label: 'Collaborate' },
    ],
    volunteer: {
      eyebrow: 'Volunteer With Us',
      title: 'Become a Volunteer',
      paragraphs: [
        'Be part of a community working towards inclusive and sustainable rural development.',
        'Whether you are a student, working professional, entrepreneur or someone who wishes to contribute to society, your time, knowledge and skills can make a difference.',
        'Join us in supporting community engagement, programme activities and meaningful development initiatives.',
      ],
      button: 'Register as a Volunteer',
      interestAreasLabel: 'Areas you can volunteer in',
      interestAreas: [
        'Education & Youth Development',
        'Livelihood & Entrepreneurship',
        'Community Development & Wellbeing',
        'Environmental Activities',
        'Events & Community Engagement',
        'Media & Communication',
      ],
      modesLabel: 'Volunteer your way',
      modes: ['On-ground', 'Online', 'Both'],
    },
    expertise: {
      eyebrow: 'Share Your Knowledge & Expertise',
      title: 'Contribute Your Knowledge',
      paragraphs: [
        'We welcome professionals, educators, mentors, experts and individuals who are willing to share their knowledge and experience to support community development.',
        'You can contribute through mentoring, training, technical guidance, professional expertise and knowledge-sharing activities.',
      ],
      modes: ['Mentoring', 'Training', 'Technical guidance', 'Professional expertise', 'Knowledge sharing'],
      button: 'Express Your Interest',
    },
    partner: {
      eyebrow: 'Institutional Partnerships',
      title: 'Partner With Us',
      paragraphs: [
        'We welcome partnerships with institutions and organisations that share our commitment to inclusive and sustainable development.',
      ],
      listLabel: 'We look forward to collaborating with:',
      partners: [
        'Schools and colleges',
        'Educational institutions',
        'Non-profit organisations',
        'Healthcare professionals and institutions',
        'Corporate organisations',
        'Development institutions',
        'Community-based organisations',
      ],
      closing:
        'Together, we can connect knowledge, networks, expertise and resources to create meaningful opportunities for communities.',
      button: 'Partnership Enquiry',
    },
    support: {
      eyebrow: 'Support Our Programmes',
      title: 'Support Community Initiatives',
      paragraphs: [
        'Your support can help strengthen programmes and activities that create opportunities for rural communities.',
        'Individuals and institutions can contribute through financial assistance or in-kind support towards specific programme requirements.',
      ],
      button: 'Contact Us to Support',
    },
    collaborate: {
      eyebrow: 'Programme Collaboration',
      title: 'Collaborate on Programmes',
      paragraphs: [
        'We welcome individuals and institutions interested in working together on programme planning, implementation, documentation and learning.',
        'Through meaningful collaboration, we aim to develop relevant initiatives that respond to community needs.',
      ],
      areas: ['Planning', 'Implementation', 'Documentation', 'Learning'],
      button: 'Explore Collaboration',
    },
  },

  /* ------------------------------------------------------------ STORIES */
  stories: {
    header: {
      eyebrow: 'Stories',
      title: 'Stories From Our Communities',
      lead: 'Every community has experiences, knowledge, traditions and stories worth sharing.',
    },
    intro: [
      'At Namma Gramam Foundation, we believe stories help people understand communities, recognise local strengths and bring different perspectives together.',
      'This space brings together rural voices, community experiences, ideas and updates from our journey.',
    ],
    readMore: 'Read the full story',
    readLess: 'Show less',
    emptyNote: 'Stories will be published here as they are documented and verified.',
    share: {
      title: 'Have a story to share?',
      text: 'If you have a community experience, local initiative or idea from your village, we would love to hear it.',
      button: 'Share your story',
    },
    sections: [
      {
        id: 'namma-oor-kathai',
        title: 'Namma Oor Kathai',
        description: 'Feature stories and content from the Namma Oor Kathai initiative.',
        topics: [
          'Rural voices',
          'Local experiences',
          'Youth perspectives',
          'Culture and traditions',
          'Community conversations',
          'Event photographs and recordings',
        ],
      },
      {
        id: 'community-stories',
        title: 'Community Stories',
        description: 'Individual and community experiences, local initiatives and inspiring journeys.',
        topics: ['Individual experiences', 'Local initiatives', 'Inspiring journeys'],
      },
      {
        id: 'perspectives',
        title: 'Perspectives & Articles',
        description: 'Articles, reflections and viewpoints on rural development and related themes.',
        topics: [
          'Rural development',
          'Education',
          'Youth opportunities',
          'Livelihoods',
          'Social inclusion',
          'Health and wellbeing',
          'Sustainable communities',
        ],
      },
      {
        id: 'news',
        title: 'News & Updates',
        description: 'Announcements and updates from Namma Gramam Foundation.',
        topics: [
          'NGF announcements',
          'Events and activities',
          'Programme updates',
          'Partnership announcements',
          'Volunteer opportunities',
        ],
      },
    ],
  },

  /* ------------------------------------------------------------ CONTACT */
  contact: {
    header: {
      eyebrow: 'Contact',
      title: 'Connect With Namma Gramam Foundation',
      lead: 'We would love to hear from you.',
    },
    intro: [
      'Whether you are an individual, institution, organisation, volunteer or potential partner, feel free to connect with us.',
      'We welcome enquiries, ideas and opportunities for collaboration.',
    ],
    infoTitle: 'Contact Information',
    categories: [
      { id: 'general', label: 'General Enquiry' },
      { id: 'volunteer', label: 'Volunteer Enquiry' },
      { id: 'partnership', label: 'Partnership Enquiry' },
      { id: 'collaboration', label: 'Programme Collaboration' },
      { id: 'other', label: 'Other' },
    ],
    /** Opening lines pre-filled when arriving from a "Be a Part of Change" button (?intent=…). */
    intents: {
      volunteer: { enquiry: 'volunteer', message: 'I would like to volunteer with Namma Gramam Foundation.' },
      expertise: {
        enquiry: 'general',
        message: 'I would like to contribute my knowledge and expertise (mentoring, training or technical guidance).',
      },
      partnership: { enquiry: 'partnership', message: 'Our institution / organisation would like to explore a partnership with NGF.' },
      support: { enquiry: 'general', message: 'I would like to support NGF’s community programmes (financial or in-kind support).' },
      collaboration: { enquiry: 'collaboration', message: 'I am interested in collaborating with NGF on programmes.' },
      story: { enquiry: 'other', message: 'I would like to share a story from my community.' },
    },
    form: {
      title: 'Send Us a Message',
      fields: {
        name: 'Full Name',
        email: 'Email Address',
        phone: 'Phone Number',
        organisation: 'Organisation (Optional)',
        enquiry: 'Subject / Type of Enquiry',
        message: 'Message',
        selectPlaceholder: 'Select a type of enquiry',
      },
      placeholders: {
        name: 'Your full name',
        email: 'you@example.com',
        phone: '+91 98765 43210',
        organisation: 'School, company or organisation',
        message: 'How can we help?',
      },
      errors: {
        name: 'Please enter your full name.',
        email: 'Please enter a valid email address.',
        phone: 'Please enter a valid phone number.',
        enquiry: 'Please choose the type of enquiry.',
        message: 'Please write a message (at least 10 characters).',
      },
      submit: 'Send Message',
      howItWorks:
        'Clicking “Send Message” opens your email app with your message ready to send to NGF. Please press send in your email app to deliver it.',
      privacyPrefix: 'By sending a message, you agree to our',
      privacyLink: 'Privacy Policy',
      sending: 'Sending…',
      deliveredTitle: 'Thank you — your message has been sent',
      deliveredBody: 'Namma Gramam Foundation has received your message and will get back to you at',
      errorText: 'Your message could not be sent just now. Please try again, or use your email app instead.',
      useEmailApp: 'Use my email app instead',
      sentTitle: 'Your message is ready in your email app',
      sentBody: 'Please press send in your email app to deliver it. If your email app did not open, you can write to us directly at',
      copyEmail: 'Copy email address',
      copyMessage: 'Copy the message',
      backToForm: 'Back to the form',
      tooLong: 'Please paste your message here. You can copy it from the NGF website.',
      copied: 'Copied',
      openAgain: 'Open email app again',
      newMessage: 'Write another message',
      emailSubjectPrefix: 'NGF Website',
      emailLabels: {
        name: 'Name',
        email: 'Email',
        phone: 'Phone',
        organisation: 'Organisation',
        enquiry: 'Enquiry Type',
        message: 'Message',
        notProvided: 'Not provided',
      },
    },
  },

  /* ------------------------------------------------ IMPACT & TRANSPARENCY */
  impact: {
    header: {
      eyebrow: 'Accountability',
      title: 'Impact & Transparency',
      lead: 'Namma Gramam Foundation believes that transparency, accountability and responsible governance are essential to meaningful and sustainable development.',
    },
    intro:
      'We are committed to maintaining transparency in our organisational functioning, programme activities and use of resources.',
    details: {
      title: 'Organisation Details',
      rows: [
        ['Organisation Name', 'Namma Gramam Foundation'],
        ['Legal Status', 'Section 8 Company'],
        ['Date of Incorporation', '29 December 2025'],
        ['Area of Work', 'Rural Development'],
        ['Geographical Scope', 'India'],
        ['Registrations', 'PAN and TAN available; registered on NGO Darpan'],
      ],
      statusLabel: 'Registration status',
      statusNote:
        'Applications for registration under Section 12AB and approval under Section 80G have been submitted and are awaiting approval.',
    },
    governance: {
      title: 'Governance & Leadership',
      boardLabel: 'Board of Directors',
      note: 'Further information on leadership responsibilities and organisational governance will be published here.',
    },
    reports: {
      title: 'Reports & Documents',
      note: 'As documents become available, we will publish them here.',
      items: ['Annual reports', 'Financial statements', 'Activity reports', 'Programme reports', 'Relevant organisational policies'],
    },
    updates: {
      title: 'Programme Updates & Impact',
      note: 'Verified information will be shared here as programmes progress. We do not publish estimated or unverified figures.',
      items: ['Activities conducted', 'Programmes implemented', 'Communities engaged', 'Partnerships established', 'Outcomes and learnings'],
    },
  },

  /* ------------------------------------------------ VOLUNTEER REGISTRATION */
  volunteer: {
    header: {
      eyebrow: 'Volunteer With Us',
      title: 'Volunteer Registration',
      lead: 'Your time, knowledge and skills can make a difference. Tell us a little about yourself, and Namma Gramam Foundation will contact you.',
    },
    form: {
      title: 'Register as a Volunteer',
      fields: {
        name: 'Full Name',
        phone: 'WhatsApp / Mobile Number',
        email: 'Email Address',
        city: 'City / District',
        status: 'Current Status',
        statusOther: 'Please tell us your current status',
        interests: 'Areas of Interest',
        interestsHint: 'Choose one or more.',
        mode: 'Preferred Volunteering Mode',
        why: 'Why would you like to volunteer with NGF? (Optional)',
      },
      statuses: [
        { id: 'school', label: 'School Student' },
        { id: 'college', label: 'College Student' },
        { id: 'working', label: 'Working Professional' },
        { id: 'business', label: 'Entrepreneur / Self-employed' },
        { id: 'other', label: 'Other' },
      ],
      cityPlaceholder: 'For example, Madurai',
      errors: {
        city: 'Please enter your city or district.',
        status: 'Please choose your current status.',
        statusOther: 'Please tell us your current status.',
        interests: 'Please choose at least one area.',
        mode: 'Please choose how you would like to volunteer.',
      },
      submit: 'Register',
      privacyPrefix: 'By registering, you agree to our',
      sentTitle: 'Thank you for registering',
      sentBody: 'Namma Gramam Foundation has received your details and will contact you.',
      errorText: 'Your registration could not be sent just now. Please try again, or use your email app instead.',
      again: 'Register another person',
    },
  },

  /* ------------------------------------------------------------- EVENTS */
  events: {
    header: {
      eyebrow: 'Events',
      title: 'Events',
      lead: 'See what is coming up, what is happening now and what we have done together. Everyone is welcome to join.',
    },
    join: 'Join this event',
    joinEvents: 'Join Events',
    allEvents: 'See all events',
    closed: 'This event can no longer be joined. Please look at our other events.',
    groups: [
      { id: 'upcoming', title: 'Upcoming Events', text: 'Events planned for the coming days.', emptyNote: 'New events will be announced here.' },
      { id: 'ongoing', title: 'Ongoing Events', text: 'Events happening now.', emptyNote: 'There is no event at the moment.' },
      { id: 'past', title: 'Past Events', text: 'Events that have already taken place.', emptyNote: 'Events will be listed here after they have taken place.' },
    ],
    form: {
      title: 'Join this event',
      fields: {
        name: 'Full Name',
        phone: 'WhatsApp / Mobile Number',
        city: 'Village / Town / City',
        people: 'How many people are coming?',
        email: 'Email Address (Optional)',
        note: 'Anything we should know? (Optional)',
      },
      errors: {
        city: 'Please enter your village, town or city.',
        people: 'Please enter a number from 1 to 100.',
      },
      submit: 'Join',
      sentTitle: 'Thank you for joining',
      sentBody: 'Namma Gramam Foundation has received your details and will contact you if needed.',
      again: 'Register another person',
    },
  },

  /* ----------------------------------------------------------- PARTNERS */
  partners: {
    header: {
      eyebrow: 'Partnerships',
      title: 'Our Partners',
      lead: 'The institutions and organisations we work with for inclusive and sustainable rural development.',
    },
    link: 'See our partners',
    visit: 'Visit website',
    emptyNote: 'Our partners will be listed here soon.',
    cta: {
      title: 'Would you like to work with us?',
      text: 'We welcome institutions and organisations that share our commitment to rural communities.',
      button: 'Partnership Enquiry',
    },
  },

  /* ------------------------------------------------------------- LEGAL */
  privacy: {
    header: { eyebrow: 'Legal', title: 'Privacy Policy', lead: 'How Namma Gramam Foundation handles information shared through this website.' },
    draftNote: 'This policy is a draft and will be finalised after review by Namma Gramam Foundation.',
    sections: [
      {
        heading: 'Information you share with us',
        paragraphs: [
          'This website does not have user accounts for visitors. When you press “Send Message” on the contact form, your name, email address, phone number, organisation (if you give one) and message are saved on our own server. Only people authorised by NGF can sign in and read them. If the form cannot send your message, you can choose to send it from your own email app instead.',
          'When you register as a volunteer, the details you enter (your name, phone number, email address, city or district, current status, interests and, if you give one, your reason) are saved on the same server and read by the same people, to coordinate volunteering.',
          'We use the information you send us only to respond to you and to follow up on your enquiry, volunteering or partnership. We keep it only for as long as we need it for this. A backup copy is kept on a separate private server and is deleted after about 30 days.',
        ],
      },
      {
        heading: 'Cookies and preferences',
        paragraphs: [
          'We do not use advertising or analytics cookies. Your browser remembers your language choice (English or Tamil) on your own device so the site opens in the same language next time. It also keeps a copy of the public text of this site, so pages open on slow connections.',
        ],
      },
      {
        heading: 'Website hosting and third-party services',
        paragraphs: [
          'This website runs on an Oracle Cloud server in Hyderabad, India. Like most websites, the server records each visit: your IP address, the page you opened, the time and the type of browser. We use these records only to keep the website safe and working, and they are deleted after about two weeks.',
        ],
      },
      {
        heading: 'Sharing and your choices',
        paragraphs: [
          'We do not sell or rent personal information. We share it only where needed to respond to you, or where required by law.',
          'You can ask us to access, correct or delete information you have shared with us by writing to our email address below.',
        ],
      },
      {
        heading: 'When you join an event',
        paragraphs: [
          'When you join an event, the details you enter (your name, phone number, village, town or city, the number of people coming and, if you give them, your email address and note) are saved on our own server together with the name of the event. Only people authorised by NGF can read them, to organise the event and to contact you about it. We keep them only for as long as we need them for this.',
        ],
      },
    ],
    contactLine: 'Questions about this policy? Write to us at',
  },

  terms: {
    header: { eyebrow: 'Legal', title: 'Terms & Conditions', lead: 'The terms that apply when you use the Namma Gramam Foundation website.' },
    draftNote: 'These terms are a draft and will be finalised after review by Namma Gramam Foundation.',
    sections: [
      {
        heading: 'Use of this website',
        paragraphs: [
          'This website shares information about Namma Gramam Foundation and its work. You may browse it and share links to it for personal and non-commercial purposes.',
        ],
      },
      {
        heading: 'Accuracy of information',
        paragraphs: [
          'We publish information in good faith and update it as our work progresses. Proposed initiatives are clearly marked as proposals and should not be read as existing programmes or facilities.',
        ],
      },
      {
        heading: 'Logo, text and photographs',
        paragraphs: [
          'The NGF name, logo, text and photographs on this website belong to Namma Gramam Foundation or are used with permission. Please do not reuse them without our written permission.',
        ],
      },
      {
        heading: 'Contributions and external links',
        paragraphs: [
          'No payments are collected through this website. Any support or contribution is arranged directly with NGF.',
          'Links to other websites are provided for convenience. We are not responsible for the content or practices of those websites.',
        ],
      },
      {
        heading: 'Changes and governing law',
        paragraphs: [
          'We may update these terms from time to time. These terms are governed by the laws of India.',
        ],
      },
    ],
    contactLine: 'Questions about these terms? Write to us at',
  },
};

export type SiteContent = typeof en;
