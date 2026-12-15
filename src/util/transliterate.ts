// Hybrid Online + Offline Bengali <-> English transliteration utility for Web, Server & Android APK
// Preserves all numbers (0-9), time syntax (am, pm, to, till, until, start, stop),
// unit suffixes (M, H), backticks, math operators, parentheses, and exact newlines.
import { Capacitor, CapacitorHttp } from '@capacitor/core';

const EN_TO_BN_DICT: Record<string, string> = {
  // Common schedule & vehicle words
  anytext: 'এনিটেক্সট',
  trip: 'ট্রিপ',
  trips: 'ট্রিপ',
  jcb: 'জেসিবি',
  tractor: 'ট্র্যাক্টর',
  trolley: 'ট্রলি',
  harvester: 'হার্ভেস্টার',
  diesel: 'ডিজেল',
  petrol: 'পেট্রোল',
  fuel: 'জ্বালানি',
  oil: 'তেল',
  bigha: 'বিঘা',
  katha: 'কাঠা',
  hour: 'ঘণ্টা',
  hours: 'ঘণ্টা',
  road: 'রোড',
  field: 'মাঠ',
  land: 'জমি',
  work: 'কাজ',
  extra: 'অতিরিক্ত',
  vip: 'ভিআইপি',
  ok: 'ওকে',
  dhaan: 'ধান',
  dhan: 'ধান',
  kata: 'কাটা',
  chash: 'চাষ',
  chas: 'চাষ',
  mati: 'মাটি',
  bali: 'বালি',
  it: 'ইট',
  pathor: 'পাথর',
  bags: 'বস্তা',

  // Bengali Surnames & common variants
  chatergy: 'চ্যাটার্জি',
  chattergy: 'চ্যাটার্জি',
  chaterjee: 'চ্যাটার্জি',
  chatterjee: 'চ্যাটার্জি',
  chaterji: 'চ্যাটার্জি',
  chatterji: 'চ্যাটার্জি',
  chatterje: 'চ্যাটার্জি',
  chattopadhyay: 'চট্টোপাধ্যায়',
  banergy: 'ব্যানার্জি',
  banerjee: 'ব্যানার্জি',
  banerji: 'ব্যানার্জি',
  bandyopadhyay: 'বন্দ্যোপাধ্যায়',
  mukhergy: 'মুখার্জি',
  mukherjee: 'মুখার্জি',
  mukherji: 'মুখার্জি',
  mukhopadhyay: 'মুখোপাধ্যায়',
  ganguly: 'গাঙ্গুলি',
  ganguli: 'গাঙ্গুলি',
  gangopadhyay: 'গঙ্গোপাধ্যায়',
  bhattacharya: 'ভট্টাচার্য',
  bhattacharjee: 'ভট্টাচার্য',
  bhattacharji: 'ভট্টাচার্য',
  chakraborty: 'চক্রবর্তী',
  chakroborty: 'চক্রবর্তী',
  chakrabarti: 'চক্রবর্তী',
  chakravarty: 'চক্রবর্তী',
  chowdhury: 'চৌধুরী',
  choudhury: 'চৌধুরী',
  choudhary: 'চৌধুরী',
  chaudhuri: 'চৌধুরী',
  majumdar: 'মজুমদার',
  mazumdar: 'মজুমদার',
  majumder: 'মজুমদার',
  mazumder: 'মজুমদার',
  sengupta: 'সেনগুপ্ত',
  dasgupta: 'দাশগুপ্ত',
  bhowmik: 'ভৌমিক',
  bhoumik: 'ভৌমিক',
  adhikari: 'অধিকারী',
  adhikary: 'অধিকারী',
  pramanik: 'প্রামাণিক',
  karmakar: 'কর্মকার',
  kumbhakar: 'কুম্ভকার',
  sutradhar: 'সূত্রধর',
  malakar: 'মালাকার',
  mahato: 'মাহাতো',
  mahata: 'মাহাতো',
  mahatoa: 'মাহাতো',
  mahanta: 'মহান্ত',
  singha: 'সিংহ',
  sinha: 'সিনহা',
  singh: 'সিং',
  nondi: 'নন্দী',
  nandi: 'নন্দী',
  kundu: 'কুন্ডু',
  bauri: 'বাউরি',
  bouri: 'বাউরি',
  akhuli: 'আখুলি',
  nayok: 'নায়ক',
  nayek: 'নায়েক',
  nayak: 'নায়ক',
  ghosh: 'ঘোষ',
  ghos: 'ঘোষ',
  ghose: 'ঘোষ',
  bagdi: 'বাগদি',
  vandari: 'ভান্ডারী',
  bhandari: 'ভান্ডারী',
  das: 'দাস',
  de: 'দে',
  dey: 'দে',
  mondal: 'মন্ডল',
  mandal: 'মন্ডল',
  mondol: 'মন্ডল',
  biswas: 'বিশ্বাস',
  roy: 'রায়',
  ray: 'রায়',
  paul: 'পাল',
  pal: 'পাল',
  sen: 'সেন',
  bose: 'বসু',
  basu: 'বসু',
  mitra: 'মিত্র',
  dutta: 'দত্ত',
  datta: 'দত্ত',
  sarkar: 'সরকার',
  sircar: 'সরকার',
  sardar: 'সর্দার',
  sarder: 'সর্দার',
  haldar: 'হালদার',
  halder: 'হালদার',
  patra: 'পাত্র',
  bera: 'বেড়া',
  maiti: 'মাইতি',
  maity: 'মাইতি',
  jana: 'জানা',
  manna: 'মান্না',
  hazra: 'হাজরা',
  hajra: 'হাজরা',
  khan: 'খান',
  sheikh: 'শেখ',
  sk: 'শেখ',
  sekh: 'শেখ',
  molla: 'মোল্লা',
  mollah: 'মোল্লা',
  islam: 'ইসলাম',
  ali: 'আলী',
  rahman: 'রহমান',
  rahaman: 'রহমান',
  saha: 'সাহা',
  shaha: 'সাহা',
  sadhu: 'সাধু',
  samanta: 'সামন্ত',
  santra: 'সাঁতরা',
  malik: 'মালিক',
  mallick: 'মল্লিক',
  mallik: 'মল্লিক',
  maji: 'মাজি',
  majhi: 'মাঝি',
  murmu: 'মুর্মু',
  soren: 'সোরেন',
  tudu: 'টুডু',
  hansda: 'হাঁসদা',
  hembram: 'হেমব্রম',
  gorai: 'গড়াই',
  garai: 'গড়াই',
  laha: 'লাহা',
  mishra: 'মিশ্র',
  misra: 'মিশ্র',
  panda: 'পান্ডা',
  ojha: 'ওঝা',
  tiwari: 'তিওয়ারি',
  pandey: 'পান্ডে',
  yadav: 'যাদব',
  shaw: 'সাউ',
  sahu: 'সাহু',
  ansari: 'আনসারী',
  laskar: 'লস্কর',
  tarafdar: 'তরফদার',
  talukdar: 'তালুকদার',
  kazi: 'কাজী',
  mirza: 'মির্জা',
  fakir: 'ফকির',
  bepari: 'বেপারী',
  patel: 'প্যাটেল',
  koley: 'কোলে',
  kole: 'কোলে',
  naskar: 'নস্কর',
  purkait: 'পুরকাইত',
  gayen: 'গায়েন',
  baidya: 'বৈদ্য',
  barik: 'বারিক',
  lohar: 'লোহার',
  bag: 'বাগ',
  ruidas: 'রুইদাস',
  rabidas: 'রবিদাস',
  dome: 'ডোম',
  dom: 'ডোম',
  tanti: 'তাঁতি',
  modak: 'মোদক',
  shil: 'শীল',
  sil: 'শীল',
  ghorai: 'ঘোড়াই',
  ghorui: 'ঘড়ুই',
  dinda: 'দিন্দা',
  bhuiya: 'ভুঁইয়া',
  bhuinya: 'ভুঁইয়া',
  roybarman: 'রায়বর্মণ',
  barman: 'বর্মণ',
  burman: 'বর্মণ',
  debnath: 'দেবনাথ',
  nath: 'নাথ',
  gupta: 'গুপ্ত',
  kar: 'কর',
  guha: 'গুহ',
  chanda: 'চন্দ',
  chandra: 'চন্দ্র',
  bagchi: 'বাগচী',
  lahiri: 'লাহিড়ী',
  sanyal: 'সান্যাল',
  goswami: 'গোস্বামী',
  ghoshal: 'ঘোষাল',
  ghosal: 'ঘোষাল',
  bhatta: 'ভট্ট',

  // Common First Names
  tonu: 'তনু',
  tanu: 'তনু',
  monu: 'মনু',
  manu: 'মনু',
  sonu: 'সোনু',
  raju: 'রাজু',
  bapi: 'বাপি',
  rony: 'রনি',
  jony: 'জনি',
  tony: 'টনি',
  bobby: 'ববি',
  boby: 'ববি',
  popy: 'পপি',
  bablu: 'বাবলু',
  bhola: 'ভোলা',
  kanu: 'কানু',
  lalu: 'লালু',
  shibu: 'শিবু',
  sibu: 'শিবু',
  dipu: 'দীপু',
  tipu: 'টিপু',
  mithu: 'মিঠু',
  mithun: 'মিঠুন',
  liton: 'লিটন',
  ripon: 'রিপন',
  shipon: 'শিপন',
  sujon: 'সুজন',
  sohan: 'সোহান',
  rohan: 'রোহান',
  arun: 'অরুণ',
  sapon: 'স্বপন',
  swapan: 'স্বপন',
  tapan: 'তপন',
  topon: 'তপন',
  manasaram: 'মনসারাম',
  mansaram: 'মনসারাম',
  rahim: 'রহিম',
  karim: 'করিম',
  rahul: 'রাহুল',
  gorib: 'গরিব',
  garib: 'গরিব',
  tarok: 'তারক',
  tarak: 'তারক',
  kajol: 'কাজল',
  kajal: 'কাজল',
  manik: 'মানিক',
  dhononjoy: 'ধনঞ্জয়',
  dhananjoy: 'ধনঞ্জয়',
  sumvunath: 'শম্ভুনাথ',
  shambhunath: 'শম্ভুনাথ',
  shambhu: 'শম্ভু',
  barun: 'বরুণ',
  nobin: 'নবীন',
  nabin: 'নবীন',
  ramkrisno: 'রামকৃষ্ণ',
  ramkrishna: 'রামকৃষ্ণ',
  krishna: 'কৃষ্ণ',
  bidhan: 'বিধান',
  kornodeb: 'কর্ণদেব',
  karnadev: 'কর্ণদেব',
  vogiroth: 'ভগীরথ',
  bhagirath: 'ভগীরথ',
  sourup: 'সৌরূপ',
  sourov: 'সৌরভ',
  sourav: 'সৌরভ',
  saurav: 'সৌরভ',
  gourav: 'গৌরভ',
  gaurav: 'গৌরভ',
  goutam: 'গৌতম',
  gautam: 'গৌতম',
  raghunath: 'রঘুনাথ',
  voirob: 'ভৈরব',
  bhairab: 'ভৈরব',
  robin: 'রবিন',
  rabin: 'রবিন',
  alok: 'অলোক',
  ashok: 'অশোক',
  asok: 'অশোক',
  basudeb: 'বাসুদেব',
  basudev: 'বাসুদেব',
  gopal: 'গোপাল',
  babu: 'বাবু',
  hiralal: 'হীরালাল',
  akal: 'অকাল',
  boren: 'বরেন',
  baren: 'বরেন',
  pores: 'পরেশ',
  paresh: 'পরেশ',
  naresh: 'নরেশ',
  suresh: 'সুরেশ',
  ramesh: 'রমেশ',
  mahesh: 'মহেশ',
  ganesh: 'গণেশ',
  dinesh: 'দীনেশ',
  umesh: 'উমেশ',
  bipottaron: 'বিপত্তারণ',
  bipattaran: 'বিপত্তারণ',
  ranjon: 'রঞ্জন',
  ranjan: 'রঞ্জন',
  ranjit: 'রঞ্জিত',
  sanjit: 'সঞ্জিত',
  sujit: 'সুজিৎ',
  ajit: 'অজিৎ',
  biswajit: 'বিশ্বজিৎ',
  prosenjit: 'প্রসেনজিৎ',
  prasenjit: 'প্রসেনজিৎ',
  surajit: 'সুরজিৎ',
  subhajit: 'শুভজিৎ',
  satyajit: 'সত্যজিৎ',
  indrajit: 'ইন্দ্রজিৎ',
  tapas: 'তাপস',
  tapos: 'তাপস',
  subhash: 'সুভাষ',
  subhas: 'সুভাষ',
  bikash: 'বিকাশ',
  prakash: 'প্রকাশ',
  palash: 'পলাশ',
  polash: 'পলাশ',
  dipak: 'দীপক',
  deepak: 'দীপক',
  sanjay: 'সঞ্জয়',
  sanjoy: 'সঞ্জয়',
  bijoy: 'বিজয়',
  vijay: 'বিজয়',
  ajoy: 'অজয়',
  ajay: 'অজয়',
  sujoy: 'সুজয়',
  abhishek: 'অভিষেক',
  avishek: 'অভিষেক',
  uttam: 'উত্তম',
  gobinda: 'গোবিন্দ',
  gobindo: 'গোবিন্দ',
  shyamal: 'শ্যামল',
  syamal: 'শ্যামল',
  kamal: 'কমল',
  komol: 'কমল',
  bimal: 'বিমল',
  bimol: 'বিমল',
  nirmal: 'নির্মল',
  amal: 'অমল',
  dilip: 'দিলীপ',
  pradip: 'প্রদীপ',
  pradeep: 'প্রদীপ',
  sandip: 'সন্দীপ',
  sudip: 'সুদীপ',
  suman: 'সুমন',
  sumon: 'সুমন',
  susanta: 'সুশান্ত',
  sushanta: 'সুশান্ত',
  prashanta: 'প্রশান্ত',
  prasanta: 'প্রশান্ত',
  ananta: 'অনন্ত',
  basanta: 'বসন্ত',
  hemanta: 'হেমন্ত',
  sukanta: 'সুকান্ত',
  jayanta: 'জয়ন্ত',
  joyonto: 'জয়ন্ত',
  ashis: 'আশিস',
  ashish: 'আশিস',
  debashis: 'দেবাশিস',
  debasis: 'দেবাশিস',
  subrata: 'সুব্রত',
  subroto: 'সুব্রত',
  partha: 'পার্থ',
  kartik: 'কার্তিক',
  rupam: 'রূপম',
  anupam: 'অনুপম',
  anup: 'অনুপ',
  swarup: 'স্বরূপ',
  arup: 'অরূপ',
  soumen: 'সৌমেন',
  soumitra: 'সৌমিত্র',
  sajib: 'সজীব',
  rajib: 'রাজীব',
  sanjib: 'সঞ্জীব',
  biplab: 'বিপ্লব',
  biplob: 'বিপ্লব',
  milan: 'মিলন',
  milon: 'মিলন',
  chandan: 'চন্দন',
  nandan: 'নন্দন',
  madan: 'মদন',
  badal: 'বাদল',
  manoj: 'মনোজ',
  pankaj: 'পঙ্কজ',
  vinod: 'বিনোদ',
  binod: 'বিনোদ',
  anirban: 'অনির্বাণ',
  koushik: 'কৌশিক',
  kaushik: 'কৌশিক',
  souvik: 'সৌভিক',
  somnath: 'সোমনাথ',
  biswanath: 'বিশ্বনাথ',
  amar: 'অমর',
  samar: 'সমর',
  tushar: 'তুষার',
  subham: 'শুভম',
  shubham: 'শুভম',
  pritam: 'প্রীতম',
  arindam: 'অরিন্দম',
  subhankar: 'শুভঙ্কর',
  dipankar: 'দীপঙ্কর',
  sankar: 'শঙ্কর',
  shankar: 'শঙ্কর',
  sekhar: 'শেখর',
  shekhar: 'শেখর',
  narayan: 'নারায়ণ',
  jagannath: 'জগন্নাথ',
  nitai: 'নিতাই',
  nimai: 'নিমাই',
  gour: 'গৌর',
  ashim: 'অসীম',
  asim: 'অসীম',
  wasim: 'ওয়াসিম',
  nasim: 'নাসিম',
  shamim: 'শামীম',
  salim: 'সেলিম',
  faruk: 'ফারুক',
  rakib: 'রাকিব',
  sakib: 'সাকিব',
  akbar: 'আকবর',
  anwar: 'আনোয়ার',
  imran: 'ইমরান',
  arman: 'আরমান',
  salman: 'সালমান',
  ismail: 'ইসমাইল',
  ibrahim: 'ইব্রাহিম',
  rafiq: 'রফিক',
  shafiq: 'শফিক',
  hasan: 'হাসান',
  hossain: 'হোসেন',
  mizan: 'মিজান',
  rasel: 'রাসেল',
  sohel: 'সোহেল',
  habib: 'হাবিব',
  tapiul: 'তাপিউল',
  kasim: 'কাসিম',
  kashem: 'কাশেম',
  hemti: 'হেমটি',
  md: 'মোঃ',
};

const BN_TO_EN_DICT: Record<string, string> = {
  এনিটেক্সট: 'Anytext',
  ট্রিপ: 'trip',
  জেসিবি: 'JCB',
  ট্র্যাক্টর: 'tractor',
  ট্রলি: 'trolley',
  ডিজেল: 'diesel',
  পেট্রোল: 'petrol',
  জ্বালানি: 'fuel',
  বিঘা: 'bigha',
  কাঠা: 'katha',
  ঘণ্টা: 'hour',
  রোড: 'road',
  মাঠ: 'field',
  জমি: 'land',
  কাজ: 'work',
  ধান: 'Dhan',
  কাটা: 'Kata',
  চাষ: 'Chash',
  মাটি: 'Mati',
  বালি: 'Bali',
  ইট: 'It',
  বস্তা: 'bag',
  ভিআইপি: 'VIP',
  ওকে: 'OK',
  তনু: 'Tonu',
  চ্যাটার্জি: 'Chatterjee',
  চট্টোপাধ্যায়: 'Chattopadhyay',
  ব্যানার্জি: 'Banerjee',
  বন্দ্যোপাধ্যায়: 'Bandyopadhyay',
  মুখার্জি: 'Mukherjee',
  মুখোপাধ্যায়: 'Mukhopadhyay',
  গাঙ্গুলি: 'Ganguly',
  গঙ্গোপাধ্যায়: 'Gangopadhyay',
  ভট্টাচার্য: 'Bhattacharya',
  চক্রবর্তী: 'Chakraborty',
  চৌধুরী: 'Chowdhury',
  মজুমদার: 'Majumdar',
  সেনগুপ্ত: 'Sengupta',
  দাশগুপ্ত: 'Dasgupta',
  ভৌমিক: 'Bhowmik',
  অধিকারী: 'Adhikari',
  প্রামাণিক: 'Pramanik',
  কর্মকার: 'Karmakar',
  মাহাতো: 'Mahato',
  সিংহ: 'Singha',
  সিনহা: 'Sinha',
  অরুণ: 'Arun',
  স্বপন: 'Sapon',
  সপন: 'Sapon',
  তপন: 'Tapan',
  মনসারাম: 'Manasaram',
  আঁখুলি: 'Akhuli',
  আখুলি: 'Akhuli',
  নন্দী: 'Nandi',
  কুন্ডু: 'Kundu',
  কুণ্ডু: 'Kundu',
  বাউরি: 'Bauri',
  বাউরী: 'Bauri',
  নায়ক: 'Nayak',
  নায়েক: 'Nayek',
  ঘোষ: 'Ghosh',
  বাগদি: 'Bagdi',
  বাগদী: 'Bagdi',
  ভান্ডারী: 'Bhandari',
  ভাণ্ডারী: 'Bhandari',
  দাস: 'Das',
  দে: 'De',
  মন্ডল: 'Mandal',
  মণ্ডল: 'Mandal',
  বিশ্বাস: 'Biswas',
  রায়: 'Roy',
  পাল: 'Pal',
  সেন: 'Sen',
  বসু: 'Bose',
  মিত্র: 'Mitra',
  দত্ত: 'Dutta',
  সরকার: 'Sarkar',
  সর্দার: 'Sardar',
  হালদার: 'Haldar',
  পাত্র: 'Patra',
  বেড়া: 'Bera',
  মাইতি: 'Maity',
  জানা: 'Jana',
  মান্না: 'Manna',
  হাজরা: 'Hazra',
  খান: 'Khan',
  শেখ: 'Sheikh',
  মোল্লা: 'Molla',
  ইসলাম: 'Islam',
  আলী: 'Ali',
  রহমান: 'Rahman',
  রহিম: 'Rahim',
  করিম: 'Karim',
  রাহুল: 'Rahul',
  গরিব: 'Gorib',
  তারক: 'Tarok',
  কাজল: 'Kajol',
  মানিক: 'Manik',
  ধনঞ্জয়: 'Dhononjoy',
  শম্ভুনাথ: 'Sumvunath',
  বরুণ: 'Barun',
  নবীন: 'Nobin',
  রামকৃষ্ণ: 'Ramkrisno',
  বিধান: 'Bidhan',
  কর্ণদেব: 'Kornodeb',
  ভগীরথ: 'Vogiroth',
  সৌরূপ: 'Sourup',
  সৌরভ: 'Sourav',
  রঘুনাথ: 'Raghunath',
  ভৈরব: 'Voirob',
  রবিন: 'Robin',
  অলোক: 'Alok',
  বাসুদেব: 'Basudeb',
  গোপাল: 'Gopal',
  বাবু: 'Babu',
  হীরালাল: 'Hiralal',
  অকাল: 'Akal',
  বরেন: 'Boren',
  পরেশ: 'Pores',
  বিপত্তারণ: 'Bipottaron',
  রঞ্জন: 'Ranjon',
  তাপিউল: 'Tapiul',
  কাসিম: 'Kasim',
  হেমটি: 'Hemti',
};

const EN_CONSONANT_CLUSTERS: Array<[string, string]> = [
  ['chh', 'ছ'],
  ['ksh', 'ক্ষ'],
  ['sh', 'শ'],
  ['ch', 'চ'],
  ['kh', 'খ'],
  ['gh', 'ঘ'],
  ['jh', 'ঝ'],
  ['th', 'থ'],
  ['dh', 'ধ'],
  ['ph', 'ফ'],
  ['bh', 'ভ'],
  ['ng', 'ং'],
  ['ny', 'ঞ'],
  ['nd', 'ন্দ'],
  ['nt', 'ন্ত'],
  ['nj', 'ঞ্জ'],
  ['nk', 'ঙ্ক'],
  ['st', 'স্ত'],
  ['sk', 'স্ক'],
  ['sp', 'স্প'],
  ['tr', 'ত্র'],
  ['kr', 'ক্র'],
  ['pr', 'প্র'],
  ['br', 'ব্র'],
  ['gr', 'গ্র'],
  ['dr', 'দ্র'],
  ['sr', 'শ্র'],
  ['k', 'ক'],
  ['g', 'গ'],
  ['c', 'ক'],
  ['j', 'জ'],
  ['t', 'ত'],
  ['d', 'দ'],
  ['n', 'ন'],
  ['p', 'প'],
  ['f', 'ফ'],
  ['b', 'ব'],
  ['v', 'ভ'],
  ['m', 'ম'],
  ['y', 'য়'],
  ['r', 'র'],
  ['l', 'ল'],
  ['s', 'স'],
  ['h', 'হ'],
  ['w', 'ও'],
  ['x', 'ক্স'],
  ['z', 'জ'],
  ['q', 'ক'],
];

const EN_VOWEL_STANDALONE: Array<[string, string]> = [
  ['aa', 'আ'],
  ['ee', 'ঈ'],
  ['ii', 'ঈ'],
  ['oo', 'উ'],
  ['uu', 'ঊ'],
  ['ai', 'আই'],
  ['oi', 'ঐ'],
  ['ou', 'ঔ'],
  ['au', 'ঔ'],
  ['ri', 'ঋ'],
  ['a', 'অ'],
  ['i', 'ই'],
  ['u', 'উ'],
  ['e', 'এ'],
  ['o', 'ও'],
];

const EN_VOWEL_KAR: Array<[string, string]> = [
  ['aa', 'া'],
  ['ee', 'ী'],
  ['ii', 'ী'],
  ['oo', 'ু'],
  ['uu', 'ূ'],
  ['ai', 'াই'],
  ['oi', 'ৈ'],
  ['ou', 'ৌ'],
  ['au', 'ৌ'],
  ['ri', 'ৃ'],
  ['a', 'া'],
  ['i', 'ি'],
  ['u', 'ু'],
  ['e', 'ে'],
  ['o', ''],
];

function transliterateWordEnToBn(word: string): string {
  if (!word || !/[A-Za-z]/.test(word)) return word;
  const lower = word.toLowerCase();
  if (EN_TO_BN_DICT[lower]) {
    return EN_TO_BN_DICT[lower];
  }

  // Handle common English-Bengali surname/name endings cleanly before phonetic pass
  let working = lower;
  let suffixBn = '';
  if (working.length > 4) {
    if (/(rgy|rjee|rji)$/.test(working)) {
      working = working.replace(/(rgy|rjee|rji)$/, '');
      suffixBn = 'র্জি';
    } else if (/(gy|jee|ji)$/.test(working)) {
      working = working.replace(/(gy|jee|ji)$/, '');
      suffixBn = 'জি';
    } else if (/(?:[bcdfghjklmnpqrstvwxz])y$/.test(working)) {
      suffixBn = 'ি';
      working = working.slice(0, -1);
    } else if (/(ee|ie)$/.test(working) && working.length > 4) {
      suffixBn = 'ি';
      working = working.slice(0, -2);
    }
  }

  // Collapse double English letters like tt, kk, pp, bb, dd (except nn/ll/mm which can be Bangla geminates)
  working = working.replace(/([bcdfghjkpqrstvwxz])\1/g, '$1');

  let out = '';
  let i = 0;
  let lastWasConsonant = false;

  while (i < working.length) {
    const rest = working.slice(i);

    // Handle 'cha' at start followed by 't'/'p'/'k' (e.g. Chater..., Chaterjee) -> 'চ্যা'
    if (i === 0 && /^cha(?:t|p|k|r)/.test(rest) && suffixBn.includes('জি')) {
      out += 'চ্যা';
      i += 3;
      lastWasConsonant = false;
      continue;
    }

    if (lastWasConsonant) {
      let matchedVowel = false;
      for (const [pat, kar] of EN_VOWEL_KAR) {
        if (rest.startsWith(pat)) {
          if (pat === 'o' && i + 1 === working.length && !suffixBn && out.length > 0) {
            out += 'ো';
          } else {
            out += kar;
          }
          i += pat.length;
          lastWasConsonant = false;
          matchedVowel = true;
          break;
        }
      }
      if (matchedVowel) continue;
    } else {
      let matchedStandalone = false;
      for (const [pat, v] of EN_VOWEL_STANDALONE) {
        if (rest.startsWith(pat)) {
          out += v;
          i += pat.length;
          lastWasConsonant = false;
          matchedStandalone = true;
          break;
        }
      }
      if (matchedStandalone) continue;
    }

    let matchedConsonant = false;
    for (const [pat, cons] of EN_CONSONANT_CLUSTERS) {
      if (rest.startsWith(pat)) {
        // In English-origin '-ter'/'-er' words with 't' (like Chater...), 't' often sounds like 'ট'
        if (pat === 't' && i > 0 && /^t(?:e|a)r/.test(rest) && suffixBn) {
          out += 'ট';
        } else {
          out += cons;
        }
        i += pat.length;
        lastWasConsonant = pat !== 'ng' && pat !== 'y';
        matchedConsonant = true;
        break;
      }
    }
    if (matchedConsonant) continue;

    out += working[i];
    i += 1;
    lastWasConsonant = false;
  }

  // If word ended with a bare vowel sign and has suffixBn starting with 'র্' (like 'র্জি'), e.g., Chate -> চাটে -> চ্যাটার্জি
  if (suffixBn === 'র্জি' && out.endsWith('ে')) {
    out = out.slice(0, -1) + 'া';
  }

  return out + suffixBn;
}

const BN_CONSONANTS: Record<string, string> = {
  ক: 'k',
  খ: 'kh',
  গ: 'g',
  ঘ: 'gh',
  ঙ: 'ng',
  চ: 'ch',
  ছ: 'chh',
  জ: 'j',
  ঝ: 'jh',
  ঞ: 'n',
  ট: 't',
  ঠ: 'th',
  ড: 'd',
  ঢ: 'dh',
  ণ: 'n',
  ত: 't',
  থ: 'th',
  দ: 'd',
  ধ: 'dh',
  ন: 'n',
  প: 'p',
  ফ: 'ph',
  ব: 'b',
  ভ: 'bh',
  ম: 'm',
  য: 'j',
  র: 'r',
  ল: 'l',
  শ: 'sh',
  ষ: 'sh',
  স: 's',
  হ: 'h',
  'ড়': 'r',
  'ঢ়': 'rh',
  'য়': 'y',
  'ৎ': 't',
  'ং': 'ng',
  'ঃ': 'h',
  'ঁ': '',
};

const BN_INDEPENDENT_VOWELS: Record<string, string> = {
  অ: 'a',
  আ: 'a',
  ই: 'i',
  ঈ: 'i',
  উ: 'u',
  ঊ: 'u',
  ঋ: 'ri',
  এ: 'e',
  ঐ: 'oi',
  ও: 'o',
  ঔ: 'ou',
};

const BN_KARS: Record<string, string> = {
  'া': 'a',
  'ি': 'i',
  'ী': 'i',
  'ু': 'u',
  'ূ': 'u',
  'ৃ': 'ri',
  'ে': 'e',
  'ৈ': 'oi',
  'ো': 'o',
  'ৌ': 'ou',
};

function transliterateWordBnToEn(word: string): string {
  if (!word || !/[\u0980-\u09FF]/.test(word)) return word;
  if (BN_TO_EN_DICT[word]) {
    return BN_TO_EN_DICT[word];
  }

  const chars = Array.from(word);
  let out = '';

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1];

    // Special conjuncts: ক্ষ, জ্ঞ
    if (ch === 'ক' && next === '্' && chars[i + 2] === 'ষ') {
      out += i === 0 ? 'kh' : 'ksh';
      i += 2;
      const after = chars[i + 1];
      if (!after || (!BN_KARS[after] && after !== '্' && i + 1 < chars.length)) {
        if (after && BN_CONSONANTS[after]) out += 'a';
      }
      continue;
    }
    if (ch === 'জ' && next === '্' && chars[i + 2] === 'ঞ') {
      out += 'g';
      i += 2;
      continue;
    }

    if (BN_INDEPENDENT_VOWELS[ch] !== undefined) {
      out += BN_INDEPENDENT_VOWELS[ch];
      continue;
    }

    if (BN_KARS[ch] !== undefined) {
      out += BN_KARS[ch];
      continue;
    }

    if (ch === '্') {
      continue;
    }

    if (BN_CONSONANTS[ch] !== undefined) {
      if ((ch === 'ড' || ch === 'ঢ' || ch === 'য') && next === '়') {
        out += ch === 'য' ? 'y' : ch === 'ড' ? 'r' : 'rh';
        i += 1;
        const afterNukta = chars[i + 1];
        if (afterNukta && BN_CONSONANTS[afterNukta]) {
          out += 'o';
        }
        continue;
      }

      if (ch === 'ং' || ch === 'ৎ' || ch === 'ঃ' || ch === 'ঁ') {
        out += BN_CONSONANTS[ch];
        continue;
      }

      out += BN_CONSONANTS[ch];

      if (next && next !== '্' && !BN_KARS[next] && BN_CONSONANTS[next] !== undefined) {
        if (next !== 'ং' && next !== 'ঃ' && next !== 'ঁ') {
          out += 'o';
        }
      }
      continue;
    }

    out += ch;
  }

  if (!out) return word;
  return out.charAt(0).toUpperCase() + out.slice(1);
}

function transliteratePhrase(phrase: string, targetLang: 'bn' | 'en'): string {
  const parts = phrase.split(/([ \t.']+)/);
  return parts
    .map((part) => {
      if (!part || /^[ \t.']+$/.test(part)) return part;
      return targetLang === 'bn'
        ? transliterateWordEnToBn(part)
        : transliterateWordBnToEn(part);
    })
    .join('');
}

function maskScheduleSyntax(rawText: string) {
  const protectedTokens: string[] = [];
  const protect = (match: string) => {
    const idx = protectedTokens.length;
    protectedTokens.push(match);
    return `\uE010${idx}\uE011`;
  };

  // Protect time ranges (both parenthesized and bare), start..stop ranges, and numeric unit suffixes like 120M / 2H
  const masked = rawText
    .replace(
      /\(\s*\d{1,2}:\d{2}\s*(?:am|pm)?\s*(?::?\s*(?:to|till|until|stop|-)\s*:?)\s*\d{1,2}:\d{2}\s*(?:am|pm)?\s*\)/gi,
      protect
    )
    .replace(
      /\b\d{1,2}:\d{2}(?:\s*(?:am|pm))?\s*(?::?\s*(?:to|till|until|stop|-)\s*:?)\s*\d{1,2}:\d{2}(?:\s*(?:am|pm))?\b/gi,
      protect
    )
    .replace(
      /\bstart\s*\d{1,2}:\d{2}\s*(?:am|pm)?\s*\bstop\s*\d{1,2}:\d{2}\s*(?:am|pm)?/gi,
      protect
    )
    .replace(/\b\d+(?:\.\d+)?[MH]\b/g, protect);

  return { masked, protectedTokens };
}

function unmaskScheduleSyntax(text: string, protectedTokens: string[]): string {
  return text.replace(/\uE010(\d+)\uE011/g, (_m, idxStr) => {
    return protectedTokens[Number(idxStr)] ?? '';
  });
}

export function convertScheduleTextOffline(
  rawText: string,
  targetLang: 'bn' | 'en'
): string {
  if (!rawText || !rawText.trim()) return rawText;

  const { masked, protectedTokens } = maskScheduleSyntax(rawText);
  const phraseRegex =
    /[A-Za-z\u0980-\u09FF]+(?:(?:[ \t]+|\.[ \t]*|['’])[A-Za-z\u0980-\u09FF]+)*/g;

  const convertedMasked = masked.replace(phraseRegex, (phrase) => {
    const needsConversion =
      targetLang === 'bn'
        ? /[A-Za-z]/.test(phrase)
        : /[\u0980-\u09FF]/.test(phrase);
    if (!needsConversion) return phrase;
    return transliteratePhrase(phrase, targetLang);
  });

  return unmaskScheduleSyntax(convertedMasked, protectedTokens);
}

const EN_BN_CACHE_KEY = 'hisab_translit_en_bn_cache_v1';
const BN_EN_CACHE_KEY = 'hisab_translit_bn_en_cache_v1';
const MAX_LEARNED_ENTRIES = 500;

const memoryEnBnCache: Record<string, string> = {};
const memoryBnEnCache: Record<string, string> = {};

function readLearnedCache(key: string): Record<string, string> {
  const mem = key === EN_BN_CACHE_KEY ? memoryEnBnCache : memoryBnEnCache;
  try {
    if (typeof localStorage === 'undefined') return { ...mem };
    const raw = localStorage.getItem(key);
    if (!raw) return { ...mem };
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object'
      ? { ...(parsed as Record<string, string>), ...mem }
      : { ...mem };
  } catch {
    return { ...mem };
  }
}

function saveLearnedPairs(pairs: Array<{ en: string; bn: string }>) {
  if (!pairs.length) return;
  for (const { en, bn } of pairs) {
    const cleanEn = en.trim();
    const cleanBn = bn.trim();
    if (!cleanEn || !cleanBn) continue;
    memoryEnBnCache[cleanEn.toLowerCase()] = cleanBn;
    if (!BN_TO_EN_DICT[cleanBn]) {
      memoryBnEnCache[cleanBn] = cleanEn.charAt(0).toUpperCase() + cleanEn.slice(1);
    }
  }

  if (typeof localStorage === 'undefined') return;
  try {
    const enBn = readLearnedCache(EN_BN_CACHE_KEY);
    const bnEn = readLearnedCache(BN_EN_CACHE_KEY);

    const trimObject = (obj: Record<string, string>) => {
      const keys = Object.keys(obj);
      if (keys.length <= MAX_LEARNED_ENTRIES) return obj;
      const trimmed: Record<string, string> = {};
      for (const k of keys.slice(keys.length - MAX_LEARNED_ENTRIES)) {
        trimmed[k] = obj[k];
      }
      return trimmed;
    };

    localStorage.setItem(EN_BN_CACHE_KEY, JSON.stringify(trimObject(enBn)));
    localStorage.setItem(BN_EN_CACHE_KEY, JSON.stringify(trimObject(bnEn)));
  } catch {
    // Ignore storage quota errors
  }
}

async function fetchOnlineBengaliWords(
  words: string[],
  throwOnFailure = false
): Promise<Map<string, string>> {
  const resultMap = new Map<string, string>();
  if (!words.length) return resultMap;

  const isNative = typeof window !== 'undefined' && Capacitor.isNativePlatform();
  const chunkSize = 20;

  for (let start = 0; start < words.length; start += chunkSize) {
    const batch = words.slice(start, start + chunkSize);
    try {
      let status = 0;
      let payload: unknown = null;

      if (isNative) {
        const res = await CapacitorHttp.get({
          url: 'https://inputtools.google.com/request',
          params: {
            text: batch.join(', '),
            itc: 'bn-t-i0-und',
            num: '1',
            cp: '0',
            cs: '1',
            ie: 'utf-8',
            oe: 'utf-8',
          },
          connectTimeout: 5000,
          readTimeout: 5000,
        });
        status = res.status;
        payload = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
      } else {
        const qs = new URLSearchParams({
          text: batch.join(', '),
          itc: 'bn-t-i0-und',
          num: '1',
          cp: '0',
          cs: '1',
          ie: 'utf-8',
          oe: 'utf-8',
        });
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        try {
          const res = await fetch(`https://inputtools.google.com/request?${qs.toString()}`, {
            signal: controller.signal,
          });
          status = res.status;
          payload = await res.json().catch(() => null);
        } finally {
          clearTimeout(timer);
        }
      }

      if (status < 200 || status >= 300 || !Array.isArray(payload) || payload[0] !== 'SUCCESS') {
        if (throwOnFailure) {
          throw new Error(
            'অনলাইন সার্ভারে সংযোগ করা যায়নি। ইন্টারনেট চেক করে আবার চেষ্টা করুন অথবা অফলাইন বাটন ব্যবহার করুন।'
          );
        }
        continue;
      }

      const items = payload[1];
      if (Array.isArray(items)) {
        items.forEach((entry, idx) => {
          const sourceWord = typeof entry?.[0] === 'string' ? entry[0].trim().toLowerCase() : '';
          const candidate = entry?.[1]?.[0];
          if (typeof candidate === 'string' && candidate.trim()) {
            const key = sourceWord || batch[idx]?.toLowerCase() || '';
            if (key) {
              resultMap.set(key, candidate.trim());
            }
          }
        });
      }
    } catch (err) {
      if (throwOnFailure) {
        if (err instanceof Error && err.message.includes('অনলাইন')) {
          throw err;
        }
        throw new Error(
          'অনলাইন সার্ভারে সংযোগ করা যায়নি। ইন্টারনেট চেক করে আবার চেষ্টা করুন অথবা অফলাইন বাটন ব্যবহার করুন।'
        );
      }
      // Network offline or timeout; offline fallback handles remaining words
    }
  }

  return resultMap;
}

async function convertScheduleTextWithMode(
  rawText: string,
  targetLang: 'bn' | 'en',
  strictOnline: boolean
): Promise<string> {
  if (!rawText || !rawText.trim()) return rawText;

  const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
  if (strictOnline && !isOnline) {
    throw new Error(
      'ইন্টারনেট সংযোগ নেই। অনলাইন রূপান্তরের জন্য ইন্টারনেট চালু করুন অথবা অফলাইন বাটন ব্যবহার করুন।'
    );
  }

  const { masked, protectedTokens } = maskScheduleSyntax(rawText);
  const phraseRegex =
    /[A-Za-z\u0980-\u09FF]+(?:(?:[ \t]+|\.[ \t]*|['’])[A-Za-z\u0980-\u09FF]+)*/g;

  if (targetLang === 'bn') {
    const enBnCache = readLearnedCache(EN_BN_CACHE_KEY);
    const unknownWordMap = new Map<string, string>(); // lower -> original

    for (const match of masked.matchAll(phraseRegex)) {
      const parts = match[0].split(/([ \t.'’]+)/);
      for (const part of parts) {
        if (!part || /^[ \t.'’]+$/.test(part) || !/[A-Za-z]/.test(part)) continue;
        const lower = part.toLowerCase();
        if (!EN_TO_BN_DICT[lower] && !enBnCache[lower] && !unknownWordMap.has(lower)) {
          unknownWordMap.set(lower, part);
        }
      }
    }

    let onlineMap = new Map<string, string>();
    if (unknownWordMap.size > 0 && (strictOnline || isOnline)) {
      onlineMap = await fetchOnlineBengaliWords(
        Array.from(unknownWordMap.values()),
        strictOnline
      );
      const newPairs: Array<{ en: string; bn: string }> = [];
      onlineMap.forEach((bnVal, lowerKey) => {
        const origWord = unknownWordMap.get(lowerKey) || lowerKey;
        newPairs.push({ en: origWord, bn: bnVal });
      });
      saveLearnedPairs(newPairs);
    }

    const convertedMasked = masked.replace(phraseRegex, (phrase) => {
      if (!/[A-Za-z]/.test(phrase)) return phrase;
      const parts = phrase.split(/([ \t.'’]+)/);
      return parts
        .map((part) => {
          if (!part || /^[ \t.'’]+$/.test(part) || !/[A-Za-z]/.test(part)) return part;
          const lower = part.toLowerCase();
          return (
            EN_TO_BN_DICT[lower] ??
            onlineMap.get(lower) ??
            enBnCache[lower] ??
            transliterateWordEnToBn(part)
          );
        })
        .join('');
    });

    return unmaskScheduleSyntax(convertedMasked, protectedTokens);
  }

  // targetLang === 'en'
  const bnEnCache = readLearnedCache(BN_EN_CACHE_KEY);
  const convertedMasked = masked.replace(phraseRegex, (phrase) => {
    if (!/[\u0980-\u09FF]/.test(phrase)) return phrase;
    const parts = phrase.split(/([ \t.'’]+)/);
    return parts
      .map((part) => {
        if (!part || /^[ \t.'’]+$/.test(part) || !/[\u0980-\u09FF]/.test(part)) return part;
        return BN_TO_EN_DICT[part] ?? bnEnCache[part] ?? transliterateWordBnToEn(part);
      })
      .join('');
  });

  return unmaskScheduleSyntax(convertedMasked, protectedTokens);
}

export async function convertScheduleTextAndroidHybrid(
  rawText: string,
  targetLang: 'bn' | 'en'
): Promise<string> {
  return convertScheduleTextWithMode(rawText, targetLang, false);
}

export async function convertScheduleTextOnlineOnly(
  rawText: string,
  targetLang: 'bn' | 'en'
): Promise<string> {
  return convertScheduleTextWithMode(rawText, targetLang, true);
}
