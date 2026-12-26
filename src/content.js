// Edit here to update the page and the terminal together.
export const profile = {
  name: 'Som Sahu',
  role: 'Software Developer',
  focuses: ['Problem Solver', 'Computer Programmer', 'Tech Builder', 'AI Integrator', 'Systems Thinker'],
  email: 'som20sahu@gmail.com',
  links: {
    GitHub: 'https://github.com/Somsahu20',
    LinkedIn: 'https://linkedin.com/in/som-sahu/',
    LeetCode: 'https://leetcode.com/u/Stg_20/',
  },
  intro: 'I build software for the web. I’m drawn to thoughtful interfaces, playful interactions, and the night sky.',
  // Each row holds the phrases that roll into place together.
  statement: [
    ['I like building'],
    ['both sides', 'of a product.'],
    ['The interface', 'you touch'],
    ['and the systems'],
    ['that keep it', 'running.'],
  ],
  about: 'I’m Som, a software developer who likes to learn by building. I’ve worked on mapping connections in court cases, keeping passwords private, and getting messages delivered when services fail.',
  skills: [
    'Python', 'LangChain', 'Redis', 'Node.js', 'JavaScript', 'React',
    'C++', 'PostgreSQL', 'PyTorch', 'Hugging Face', 'Git', 'TypeScript', 'FastAPI', 'AWS',
  ],
}

const slugs = { 'Node.js': 'nodedotjs', 'C++': 'cplusplus', 'C#': 'csharp', '.NET': 'dotnet' }

export function skillIcon(skill) {
  const slug = slugs[skill] || skill.toLowerCase().replaceAll(' ', '')
  return '/skills/' + slug + '.svg'
}

export const jobs = [
  {
    company: 'TCI Express',
    role: 'Software Developer',
    period: 'Aug 2026 – Present',
    summary: 'I fine-tuned Mask2Former to detect signatures and stamps and used Qwen 27B to read handwriting. Document checks fell from hours to about five seconds each.',
  },
  {
    company: 'Hitachi India, Delhi',
    role: 'Intern',
    period: 'Jan 2026 – Jul 2026',
    summary: 'I built REST APIs with C# and ASP.NET, wrote a Python tool to compress PDFs and automated batch conversion of Outlook emails to PDF.',
  },
]

export const education = {
  university: 'J. C. Bose University of Science and Technology, YMCA, Faridabad',
  grade: 'CGPA 8.04',
}

export const certification = {
  title: 'AWS Certified Cloud Practitioner',
  period: '1 Aug 2025 – 1 Aug 2028',
}

// Artwork lives in public/. Add one object per project, in display order.
export const projects = [
  {
    title: 'Nomothetes',
    question: 'Where do the same people appear across court cases?',
    flow: ['Read the text from a PDF, using OCR for scanned pages.', 'Identify judges, lawyers and organizations in the text.', 'Follow a name through the graph to find connections between cases.'],
    description: 'Upload court documents and explore how judges, lawyers, and organizations connect across cases. Scanned pages go through OCR before the names appear on an interactive graph.',
    stack: ['React', 'FastAPI', 'Gemini'],
    image: '/nomothetes.webp',
    url: 'https://github.com/Somsahu20/Nomothetes',
  },
  {
    title: 'Occultus',
    question: 'What does the server actually need to know?',
    flow: ['Enter a credential in the browser.', 'Encrypt the entry locally before it leaves the device.', 'Store the encrypted entry on the server and decrypt it in the browser when needed.'],
    description: 'A password manager that encrypts vault entries in the browser. The server stores the encrypted data while the keys stay on your device.',
    stack: ['TypeScript', 'React', 'FastAPI'],
    image: '/occultus.webp',
    url: 'https://github.com/Somsahu20/Occultus',
  },
  {
    title: 'Sentinel',
    question: 'What happens when a delivery provider goes offline?',
    flow: ['Accept a request and put it in a Redis stream.', 'A worker picks up the message and tries to deliver it by email or SMS.', 'Record each attempt so a failed delivery can be traced through its retries.'],
    description: 'A notification service that queues email and SMS requests in Redis Streams. Background workers handle delivery, retry failures, and log each attempt.',
    stack: ['Python', 'Redis', 'PostgreSQL'],
    image: '/sentinel.webp',
    url: 'https://github.com/Somsahu20/Sentinel',
  },
]

export const interests = [
  ['Space', 'Black holes and exoplanets'],
  ['Music', 'Listening between builds'],
  ['Pool & snooker', 'Bank shots and angles'],
  ['Cricket', 'Following the match'],
  ['UFC', 'Watching the octagon'],
]

export const journey = [
  ['Find the problem', 'I start with a question. How do you spot a name that keeps coming up across hundreds of pages of court records?'],
  ['Put on a playlist', 'Headphones on, editor open. I pick one small thing to get working. For Nomothetes, that’s finding a name on a single page.'],
  ['Connect the pieces', 'I follow the data from the document to the screen. Once two cases share a name, I can draw the first connection.'],
  ['Try to break it', 'What if the PDF is a scan? I test the awkward inputs and check that the graph still makes sense.'],
  ['Ship and listen', 'I share a working version and watch where people get stuck. That’s where the next change starts.'],
]
