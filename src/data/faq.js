// FAQ fallback: searched when Naive Bayes isn't confident.
// q = ways of asking, a = fixed answer per language.
export const FAQ = [
  {
    id: "late",
    q: {
      en: [
        "what if I arrive late",
        "I'm going to be late",
        "will my booking be cancelled if I'm late",
        "how long do you hold my space",
      ],
      ka: [
        "რა მოხდება თუ დავაგვიანებ",
        "დავაგვიანებ",
        "გაუქმდება ჯავშანი თუ დავაგვიანე?",
        "რამდენ ხანს მიჩერებთ ადგილს",
      ],
    },
    a: {
      en: "Your space stays booked if you're a little late. If you don't show up, the system estimates how likely it is that you won't come, and once that risk is very high the space can be released for other drivers.",
      ka: "თუ ცოტას დააგვიანებთ, ადგილი თქვენთვის რჩება. თუ არ გამოჩნდებით, სისტემა აფასებს ალბათობას, რომ აღარ მოხვალთ, და როცა ეს რისკი ძალიან მაღალია, ადგილი შეიძლება გათავისუფლდეს სხვა მძღოლებისთვის.",
    },
  },
  {
    id: "payment",
    q: {
      en: [
        "how can I pay",
        "can I pay by card",
        "do you accept cash",
        "is payment online",
      ],
      ka: [
        "როგორ გადავიხადო",
        "შემიძლია ბარათით გადახდა?",
        "ნაღდი ფულით შეიძლება?",
        "გადახდა ონლაინ ხდება?",
      ],
    },
    a: {
      en: "You pay by card when you book. In this demo the payment is simulated, so no real money is charged. VIP bookings are free.",
      ka: "გადახდა ხდება ბარათით, დაჯავშნისას. ამ დემოში გადახდა სიმულირებულია, რეალური თანხა არ ჩამოიჭრება. VIP ჯავშნები უფასოა.",
    },
  },
  {
    id: "cancel",
    action: "openBookings",
    q: {
      en: [
        "how do I cancel a booking",
        "can I cancel my reservation",
        "I want to cancel",
      ],
      ka: [
        "როგორ გავაუქმო ჯავშანი",
        "შემიძლია ჯავშნის გაუქმება?",
        "მინდა გავაუქმო",
      ],
    },
    a: {
      en: "Open My bookings (from your profile menu or the Dashboard card). Bookings that haven't started yet can be cancelled there; started ones can't.",
      ka: "გახსენით „ჩემი ჯავშნები“ (პროფილის მენიუდან ან დაფიდან). ჯერ დაუწყებელი ჯავშნის გაუქმება იქ შეგიძლიათ, დაწყებულის — ვერა.",
    },
  },
  {
    id: "login",
    q: {
      en: [
        "how do I log in",
        "how to register",
        "can I use my gmail",
        "do I need an account",
        "which email do I use",
      ],
      ka: [
        "როგორ შევიდე ანგარიშზე",
        "როგორ დავრეგისტრირდე",
        "gmail-ით შეიძლება?",
        "ანგარიში მჭირდება?",
        "რომელი იმეილი გამოვიყენო",
      ],
    },
    a: {
      en: "Log in or register with your university email (@cu.edu.ge). Guests can look around, but booking needs an account.",
      ka: "შედით ან დარეგისტრირდით უნივერსიტეტის ელფოსტით (@cu.edu.ge). სტუმარს საიტის დათვალიერება შეუძლია, დაჯავშნისთვის კი ანგარიში საჭიროა.",
    },
  },
  {
    id: "plate",
    q: {
      en: [
        "what plate format",
        "how do I enter my license plate",
        "my plate number is not accepted",
        "plate invalid",
      ],
      ka: [
        "როგორ ჩავწერო ნომერი",
        "ნომრის ფორმატი",
        "ნომერს არ იღებს",
        "არასწორი ნომერი",
      ],
    },
    a: {
      en: "Enter a Georgian plate as AA-123-BB. The dashes are added for you as you type.",
      ka: "ჩაწერეთ ქართული ნომერი ფორმატით AA-123-BB. ტირეები აკრეფისას თავად ემატება.",
    },
  },
  {
    id: "otherDay",
    q: {
      en: [
        "can I book for tomorrow",
        "book for next week",
        "reserve for another day",
      ],
      ka: [
        "შემიძლია ხვალისთვის დავჯავშნო?",
        "მომავალი კვირისთვის დაჯავშნა",
        "სხვა დღისთვის დაჯავშნა",
      ],
    },
    a: {
      en: "Not yet: bookings are for today only, between 08:00 and 23:00.",
      ka: "ჯერჯერობით არა: ჯავშანი მხოლოდ დღევანდელ დღეზე შეიძლება, 08:00-დან 23:00-მდე.",
    },
  },
  {
    id: "gate",
    q: {
      en: [
        "how does the gate work",
        "how is my car recognised",
        "does the camera read my plate",
        "how do I enter the parking",
      ],
      ka: [
        "როგორ მუშაობს შლაგბაუმი",
        "როგორ ცნობს მანქანას",
        "კამერა კითხულობს ნომერს?",
        "როგორ შევიდე პარკინგზე",
      ],
    },
    a: {
      en: "At the entrance a camera reads your plate, the system checks it against today's bookings and shows which space to go to. In this demo the camera is simulated by uploading a photo.",
      ka: "შესასვლელთან კამერა კითხულობს ნომერს, სისტემა ამოწმებს დღევანდელ ჯავშნებს და გაჩვენებთ, რომელ ადგილზე გახვიდეთ. ამ დემოში კამერას ფოტოს ატვირთვა ცვლის.",
    },
  },
  {
    id: "lots",
    action: "spaces",
    q: {
      en: ["how many parking lots are there", "which lots do you have"],
      ka: ["რამდენი პარკინგია", "რომელი პარკინგები გაქვთ"],
    },
    a: {
      en: "There are three lots: A, B and C. You can switch between them on the Spaces page.",
      ka: "სამი პარკინგია: A, B და C. მათ შორის გადართვა ადგილების გვერდზე შეგიძლიათ.",
    },
  },
];
