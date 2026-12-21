/* WINTER fan creators for the Fan Archive page (X accounts centred on Winter).
   Source: Wu's ChatGPT list (2026-12-21) + TheQoo 팀 윈터 추천 계정 + winter0101.carrd.co, every account checked
   one by one on 2026-12-21 through a public X mirror (sotwe / teapaw). "followers" is approximate at that date,
   "last" is the newest event date the account posted (from its captions), "status": 活跃 = posted in Nov–Dec 2026,
   今年有更新 = 2026 posts but nothing in the last two months. "kind": 站姐 (own event photos / fancams),
   搬运 (updates, HQ photos, archives), GIF. Accounts that also post other members as a regular thing are left out. */
const FAN_CREATORS = [
  // 站姐 / 现场摄影
  {"handle": "iberiswinter",    "name": "Iberis",          "kind": "站姐", "followers": "81.5K", "last": "2026-12-01", "status": "活跃"},
  {"handle": "VirginSnow0101",  "name": "첫눈에 반했다",     "kind": "站姐", "followers": "78.1K", "last": "2026-12-13", "status": "活跃"},
  {"handle": "softwwinter",     "name": "SOFT",            "kind": "站姐", "followers": "59.9K", "last": "2026-12-12", "status": "活跃"},
  {"handle": "whitefor010101",  "name": "white.",          "kind": "站姐", "followers": "26.9K", "last": "2026-12-13", "status": "活跃"},
  {"handle": "Apricity010101",  "name": "Apricity",        "kind": "站姐", "followers": "19.6K", "last": "2026-12-01", "status": "活跃"},
  {"handle": "confetti_wt",     "name": "confetti",        "kind": "站姐", "followers": "17.7K", "last": "2026-12-13", "status": "活跃"},
  {"handle": "snowdrop_010101", "name": "Snow drop",       "kind": "站姐", "followers": "15.9K", "last": "2026-12-13", "status": "活跃"},
  {"handle": "sorbet_01",       "name": "Sorbet",          "kind": "站姐", "followers": "11.3K", "last": "2026-12-12", "status": "活跃"},
  {"handle": "Serendipity_wt",  "name": "Serendipity",     "kind": "站姐", "followers": "8.7K",  "last": "2026-12-01", "status": "活跃"},
  {"handle": "Helianthus_wt01", "name": "Helianthus",      "kind": "站姐", "followers": "6.3K",  "last": "2026-11-28", "status": "活跃", "note": "转发官方较多"},
  {"handle": "mistletoe_01",    "name": "mistletoe",       "kind": "站姐", "followers": "5.3K",  "last": "2026-12-12", "status": "活跃"},
  {"handle": "lightwinter0101", "name": "light.",          "kind": "站姐", "followers": "2.6K",  "last": "2026-11-29", "status": "活跃"},
  {"handle": "warmwinter01_",   "name": "warm.wt",         "kind": "站姐", "followers": "2.2K",  "last": "2026-12-09", "status": "活跃"},
  {"handle": "overfreeze_wt",   "name": "OVER FREEZE",     "kind": "站姐", "followers": "1.1K",  "last": "2026-11-29", "status": "活跃"},
  {"handle": "Frostbeam_01",    "name": "Frostbeam",       "kind": "站姐", "followers": "1K",    "last": "2026-12-12", "status": "活跃"},
  {"handle": "SignalError01",   "name": "sinal",           "kind": "站姐", "followers": "905",   "last": "2026-12-01", "status": "活跃"},
  {"handle": "Niveous_01",      "name": "NiVEOUS",         "kind": "站姐", "followers": "776",   "last": "2026-12-09", "status": "活跃"},
  {"handle": "odd_wt",          "name": "odd",             "kind": "站姐", "followers": "544",   "last": "2026-12-13", "status": "活跃"},
  {"handle": "sofie_010101",    "name": "Sophie",          "kind": "站姐", "followers": "436",   "last": "2026-12-12", "status": "活跃", "note": "2026-11 新开的号"},
  {"handle": "Eternity__0101",  "name": "Eternity.",       "kind": "站姐", "followers": "22.8K", "last": "2026-02-19", "status": "今年有更新"},
  {"handle": "Khione_0101",     "name": "Khione",          "kind": "站姐", "followers": "8.7K",  "last": "2026-05-27", "status": "今年有更新"},
  {"handle": "frostbite_wt",    "name": "frostbite",       "kind": "站姐", "followers": "7.5K",  "last": "2026-04-09", "status": "今年有更新"},
  {"handle": "doubleudeep",     "name": "deep",            "kind": "站姐", "followers": "2.4K",  "last": "2026-02-19", "status": "今年有更新"},

  // 搬运 / 归档
  {"handle": "hourlykwinter",   "name": "hourly winter",   "kind": "搬运", "followers": "181.3K", "last": "2026-12", "status": "活跃", "note": "Instagram 等动态搬运"},
  {"handle": "nano_winter",     "name": "취향의 윈터",       "kind": "搬运", "followers": "49.9K", "last": "2026-12", "status": "活跃", "note": "也转发 aespa 官方"},
  {"handle": "winterphotogram", "name": "🎞",              "kind": "搬运", "followers": "23.6K", "last": "2026-12", "status": "活跃", "note": "只发图、无文字"},
  {"handle": "ws0101_wt",       "name": "WinterSonata",    "kind": "搬运", "followers": "17.8K", "last": "2026-12", "status": "活跃"},
  {"handle": "minjeongcloset",  "name": "WINTER STYLE",    "kind": "搬运", "followers": "4.6K",  "last": "2026-12", "status": "活跃", "note": "穿搭出处（品牌/价格）"},
  {"handle": "vvinterpup",      "name": "겨울",             "kind": "搬运", "followers": "3.9K",  "last": "2026-12", "status": "活跃"},
  {"handle": "WinterPopbase",   "name": "Winter Popbase",  "kind": "搬运", "followers": "1.6K",  "last": "2026-12", "status": "活跃", "note": "英文资讯"},
  {"handle": "wnterac3",        "name": "wnterac3",        "kind": "搬运", "followers": "",      "last": "2026-12-16", "status": "活跃", "note": "简介写明 Kim Minjeong only"},
  {"handle": "wntrloops",       "name": "winter loops",    "kind": "搬运", "followers": "63.5K", "last": "2026-09", "status": "今年有更新"},
  {"handle": "winterbbls",      "name": "⭐️",             "kind": "搬运", "followers": "942",   "last": "2026-07-07", "status": "今年有更新", "note": "Bubble 归档"},

  // GIF
  {"handle": "1_bite_wt",       "name": "Bite",            "kind": "GIF", "followers": "2.3K",  "last": "2026-12", "status": "活跃"},
  {"handle": "k1ttybang",       "name": "k1ttybang",       "kind": "GIF", "followers": "1.4K",  "last": "2026-11", "status": "活跃"}
];
