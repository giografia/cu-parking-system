//training phrases for the Naive Bayes intent classifier (EN + KA).
export const INTENTS = {
  greeting: {
    en: [
      "hi",
      "hello",
      "hey there",
      "good morning",
      "good evening",
      "hello, can you help me",
    ],
    ka: [
      "გამარჯობა",
      "სალამი",
      "დილა მშვიდობისა",
      "საღამო მშვიდობისა",
      "გამარჯობა, დამეხმარები?",
      "ჰეი",
    ],
  },

  freeSpaces: {
    en: [
      "how many free spaces are there",
      "are there any free spots",
      "is lot A full",
      "find me a free space",
      "nearest free parking space",
      "any empty spots in lot B",
      "is A15 free",
      "where can I park now",
    ],
    ka: [
      "რამდენი თავისუფალი ადგილია",
      "არის თავისუფალი ადგილი?",
      "A პარკინგი სავსეა?",
      "მიპოვე თავისუფალი ადგილი",
      "უახლოესი თავისუფალი ადგილი",
      "B პარკინგში ცარიელი ადგილი არის?",
      "A15 თავისუფალია?",
      "სად შემიძლია ახლა გავაჩერო",
    ],
  },

  priceNow: {
    en: [
      "what is the price now",
      "how much per hour",
      "current tariff",
      "what's the hourly rate",
      "how much does parking cost",
      "is it cheaper in the evening",
    ],
    ka: [
      "რა ღირს ახლა",
      "საათში რა ღირს",
      "მიმდინარე ტარიფი",
      "რა არის საათობრივი ტარიფი",
      "რა ღირს პარკინგი",
      "საღამოს უფრო იაფია?",
    ],
  },

  fee: {
    en: [
      "how much from 10:00 to 14:00",
      "calculate the fee for 3 hours",
      "what will I pay from 9 to 12",
      "how much for two hours",
      "cost of parking between 17:00 and 20:00",
      "price for parking until 18:00",
    ],
    ka: [
      "რა ღირს 10:00-დან 14:00-მდე",
      "დაითვალე საფასური 3 საათზე",
      "რამდენს გადავიხდი 9-დან 12-მდე",
      "ორი საათი რა ღირს",
      "პარკინგის ფასი 17:00-დან 20:00-მდე",
      "რა ღირს 18:00-მდე",
    ],
  },

  hours: {
    en: [
      "what are the opening hours",
      "when does the parking open",
      "when does it close",
      "is the parking open at night",
      "working hours",
      "can I park overnight",
    ],
    ka: [
      "სამუშაო საათები",
      "როდის იხსნება პარკინგი",
      "როდის იკეტება",
      "ღამით ღიაა?",
      "რომელ საათამდე მუშაობს",
      "შემიძლია ღამით დავტოვო მანქანა?",
    ],
  },

  howToBook: {
    en: [
      "how do I book a space",
      "I want to reserve a spot",
      "how to make a reservation",
      "can I book parking in advance",
      "book a space for me",
      "how does booking work",
    ],
    ka: [
      "როგორ დავჯავშნო ადგილი",
      "მინდა ადგილის დაჯავშნა",
      "როგორ გავაკეთო ჯავშანი",
      "შემიძლია წინასწარ დავჯავშნო?",
      "დამიჯავშნე ადგილი",
      "როგორ მუშაობს ჯავშანი",
    ],
  },

  vip: {
    en: [
      "what are VIP spaces",
      "who can park in VIP",
      "is my car VIP",
      "how do I get VIP access",
      "can I use the VIP spots",
      "are VIP spaces free",
    ],
    ka: [
      "რა არის VIP ადგილები",
      "ვის შეუძლია VIP-ზე გაჩერება",
      "ჩემი მანქანა VIP-ია?",
      "როგორ მივიღო VIP წვდომა",
      "შემიძლია VIP ადგილის გამოყენება?",
      "VIP ადგილები უფასოა?",
    ],
  },

  myBookings: {
    en: [
      "show my bookings",
      "do I have a reservation",
      "what did I book",
      "when is my booking",
      "cancel my booking",
      "my reservations today",
    ],
    ka: [
      "მაჩვენე ჩემი ჯავშნები",
      "მაქვს ჯავშანი?",
      "რა დავჯავშნე",
      "როდის არის ჩემი ჯავშანი",
      "ჯავშნის გაუქმება",
      "ჩემი დღევანდელი ჯავშნები",
    ],
  },

  thanks: {
    en: [
      "thanks",
      "thank you",
      "great, thanks",
      "that helped",
      "perfect",
      "ok thank you",
    ],
    ka: [
      "მადლობა",
      "გმადლობთ",
      "დიდი მადლობა",
      "კარგი, მადლობა",
      "მშვენიერია",
      "დამეხმარე, მადლობა",
    ],
  },
};

// Flat list for training: [{ intent, text }]
export const EXAMPLES = Object.entries(INTENTS).flatMap(([intent, langs]) =>
  Object.values(langs)
    .flat()
    .map((text) => ({ intent, text })),
);
