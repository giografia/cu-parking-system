/*FAKE DATA */
export const TRAFFIC_LOG = [
  {
    plate: "TB-482-KS",
    event: "entry",
    time: "09:12",
    note: { type: "early", minutes: 8 },
  },
  {
    plate: "AB-317-CD",
    event: "exit",
    time: "09:05",
    note: { type: "paid", amount: 4.5 },
  },
  {
    plate: "XX-905-ZZ",
    event: "entry",
    time: "08:58",
    note: { type: "onTime" },
  },
  {
    plate: "KA-221-LM",
    event: "entry",
    time: "08:41",
    note: { type: "late", minutes: 15 },
  },
  {
    plate: "RR-064-QT",
    event: "exit",
    time: "08:30",
    note: { type: "paid", amount: 1.5 },
  },
];
