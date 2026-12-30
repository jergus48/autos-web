(window.SWX_I18N = window.SWX_I18N || {}).pl = {
  locale: "pl-PL",
  themeLabel: ["Włącz tryb ciemny", "Włącz tryb jasny"],

  assistantT: {
    think: ["Analizuję Twój problem…", "Szukam pasujących rozwiązań…", "Przeglądam nasze poprzednie projekty…", "Przygotowuję mail do naszego zespołu…"],
    understood: "Tak to rozumiemy", offTopic: "Odpowiedź",
    retryHint: "Opisz zadanie lub problem w swojej firmie, który chcesz uprościć: kto to robi, ile czasu to zajmuje i z jakich programów korzystacie.", retry: "Opisz inaczej",
    kind: { agent: "Agent AI", automation: "Automatyzacja", integration: "Integracja", app: "Aplikacja na zamówienie" },
    cx: { simple: "Proste", medium: "Średnio złożone", complex: "Złożone" },
    tooShort: "Opisz problem trochę dokładniej, w co najmniej jednym lub dwóch zdaniach.",
    err: { rate: "Zbyt wiele zapytań z rzędu. Spróbuj ponownie za kilka minut.", off: "Asystent AI jest chwilowo niedostępny. Napisz do nas poniżej albo od razu umów rozmowę.", generic: "Nie udało się uzyskać odpowiedzi. Spróbuj ponownie." },
    needFields: "Podaj imię i poprawny adres e-mail oraz zaznacz zgodę.",
    sending: "Wysyłanie…", send: "Wyślij mail",
    sent: function (n) { return "Dziękujemy, " + n + "! Mamy Twoją wiadomość i odpowiemy mailem. Jeśli wolisz porozmawiać szybciej, wybierz poniżej dogodny termin." },
    sendOff: "Automatyczna wysyłka chwilowo nie działa. Otwórz gotowy mail w swoim programie pocztowym:",
    openMail: "Otwórz w programie pocztowym",
    sendErr: "Nie udało się wysłać. Spróbuj ponownie albo napisz bezpośrednio na info@swiftrix.eu.",
    rateSend: "Z tej strony właśnie wysłano wiadomość. Jeśli chcesz coś dodać, napisz bezpośrednio na info@swiftrix.eu.",
    calFail: "Nie udało się wczytać kalendarza.",
    notesPrefix: "Z asystenta AI na swiftrix.eu"
  },

  assistantCases: {
    hakom: ["Cyfrowe zatwierdzanie protokołów", "Przenieśliśmy zatwierdzanie wszystkich protokołów na produkcji do wersji cyfrowej. Pracownicy logują się kartą firmową, widzą każdy nowy dokument do przeczytania i zatwierdzają go cyfrowo. Setki papierowych formularzy zastąpił pełny, sprawdzalny zapis.", "hakom.sk"],
    aluprint: ["Cyfrowe zatwierdzanie protokołów", "Na linii produkcyjnej firmy Aluprint wdrożyliśmy ten sam system zatwierdzania kartą. Kierownictwo od razu widzi, że wszyscy pracownicy przeczytali i zatwierdzili obowiązujące protokoły, a papierowych dokumentów już nie ma.", "aluprint.sk"],
    gaya: ["Porządkowanie archiwum faktur", "Stworzyliśmy program połączony ze skanerem, który porównuje każdą zeskanowaną papierową fakturę z bazą danych i dokładnie wskazuje, które można zniszczyć. Dzięki temu zwolniło się dużo miejsca w archiwum.", "gaya.sk"],
    geosoul: ["Program do obliczeń statycznych", "Aplikacja na zamówienie, która wykonuje obliczenia statyczne dla projektów geotechnicznych i dla każdego projektu automatycznie tworzy dopasowany raport w Wordzie. Jest powiązana z produktami klienta i uwzględnia różne typy kotew oraz warunki gruntowe.", "geosoul.sk"],
    unisport: ["Migracja bazy danych", "Zautomatyzowaliśmy przeniesienie bardzo dużej, wieloletniej bazy danych ze starej strony na nową, przy okazji czyszcząc i porządkując dane tak, aby każdy wpis trafił we właściwe miejsce.", "unisport-kovac.sk"],
    urbarlamac: ["Miesięczne rozliczenia własności", "Automatyzacja, która na podstawie najnowszych wypisów z rejestru gruntów przygotowuje w Excelu miesięczne rozliczenia wypłat dla członków spółdzielni. Żmudna, ręczna praca wykonuje się teraz sama.", "urbarlamac.sk"],
    joinupshift: ["Portal do rekrutacji i obsługi twórców klipów", "Kompletny portal do pracy z twórcami klipów: rekrutacja i wdrożenie, zarządzanie kontami, automatyczne wypłaty oraz panel ze sprzedażą, wyświetleniami i przychodem każdego z nich.", "joinupshift.com"]
  },

  calcT: {
    perMonth: "/mies.", perYear: "/rok", h: "godz.", days: "dni roboczych", months: "mies.",
    per: { day: "godz. dziennie", week: "godz. tygodniowo", month: "godz. miesięcznie" }, people: "os.",
    prefilled: "Czas uzupełniliśmy na podstawie Twojego opisu. W razie potrzeby go popraw.",
    summary: function (c, f) {
      return "Kalkulator: " + c.amount + " " + window.SWX_I18N.pl.calcT.per[c.per] + " × " + c.people + " " + window.SWX_I18N.pl.calcT.people + ", " + f.money(c.rate) + "/godz. → teraz " +
        f.money(c.costMonth) + "/mies. (" + f.money(c.costMonth * 12) + "/rok). Gdyby automatyzacja przejęła " + c.share + "%, oszczędność wyniosłaby ~" +
        f.money(c.saveYear) + "/rok i " + f.num(c.hoursFreedYear) + " godz. rocznie" + (c.payback ? ", zwrot po ~" + f.num(c.payback, 1) + " mies." : "") + "."
    }
  },

  demoT: {
    own: "Twój mail", ownSubj: "Wklej dowolny mail", from: "Od", subject: "Temat", to: "Do",
    run: "Uruchom agenta", rerun: "Uruchom ponownie", working: "Agent pracuje…",
    idle: "Czeka", busy: "Pracuje", done: "Gotowe",
    pick: "Wybierz mail po lewej i kliknij „Uruchom agenta”.",
    resultIdle: "Tu pojawi się podsumowanie agenta i szkic odpowiedzi.",
    missing: "Brakujące informacje", reply: "Szkic odpowiedzi", approve: "Zatwierdź i wyślij", edit: "Edytuj", editing: "Zakończ edycję",
    toast: "Tryb demo: w prawdziwym wdrożeniu ta odpowiedź trafiłaby do klienta z Twojej skrzynki.",
    empty: "Tabela jest jeszcze pusta. Uruchom agenta.",
    cols: ["Nr", "Klient", "Towar / usługa", "Ilość", "Kwota", "Dostawa", "Status"],
    status: { ready: "Gotowe", waiting: "Brak danych", review: "Do sprawdzenia" },
    tooShort: "Ten mail jest za krótki. Wklej co najmniej kilka zdań.",
    reading: "Czyta mail…",
    liveNote: "W trybie na żywo agent nie jest połączony z Twoim katalogiem, więc nie sprawdza cen ani stanów. W prawdziwym wdrożeniu pracuje z Twoim CRM, ERP lub Excelem.",
    err: { rate: "Zbyt wiele prób z rzędu. Spróbuj ponownie za kilka minut.", off: "Tryb na żywo jest teraz wyłączony. Wypróbuj przykładowe maile.", generic: "Nie udało się przetworzyć tego maila. Spróbuj ponownie albo wybierz przykład." },
    live: {
      type: { order: "Mail przeczytany: zamówienie", quote: "Mail przeczytany: prośba o wycenę", question: "Mail przeczytany: pytanie klienta", complaint: "Mail przeczytany: reklamacja", other: "Mail przeczytany: to nie zamówienie ani zapytanie" },
      sender: "Rozpoznany nadawca: ", noSender: "W mailu nie podano firmy nadawcy",
      items: function (n) { return n ? "Odczytane pozycje: " + n : "Nie znaleziono pozycji towarów ani usług" },
      missing: function (n) { return n ? (n === 1 ? "Brakuje jednej informacji, dlatego w odpowiedzi jest pytanie" : "Brakujące informacje: " + n + ", dlatego w odpowiedzi są pytania") : "Są wszystkie potrzebne informacje" },
      sheet: "Zapisano w tabeli zamówień", reply: "Odpowiedź gotowa, czeka na Twoje zatwierdzenie"
    },
    sys: { mail: "Poczta", crm: "CRM", stock: "Magazyn", sheet: "Tabela zamówień" }
  },

  demoSamples: [
    {
      id: "build", fromName: "Jan Zieliński", fromEmail: "j.zielinski@rytmbudowa.pl", time: "08:47",
      subject: "Zamówienie na budowę przy ul. Lipowej",
      body: "Dzień dobry,\n\nchcemy zamówić materiały na naszą budowę przy ul. Lipowej 68 w Warszawie:\n- cement CEM II/A-LL 42,5 R, 40 worków po 25 kg\n- pręty zbrojeniowe B500SP Ø12, 1,2 t\n- bloczki betonowe 25 cm, 6 palet\n\nProsimy o dostawę 15 października do godz. 10:00. Towar odbierze kierownik budowy Marcin, tel. 600 000 000.\nFakturę prosimy wystawić na Rytm Budowa sp. z o.o.\n\nPozdrawiam\nJan Zieliński\nDział zakupów",
      steps: [
        ["mail", "Mail przeczytany: nowe zamówienie"],
        ["crm", "Klient znaleziony w CRM: Rytm Budowa sp. z o.o., faktura na firmę"],
        ["stock", "3 pozycje dopasowane do katalogu, ceny sprawdzone"],
        ["stock", "Stany sprawdzone: wszystko jest dostępne"],
        ["sheet", "Zamówienie zapisane: 3 wiersze, 9 000,00 zł netto"],
        ["mail", "Potwierdzenie dla klienta gotowe, czeka na Twoje zatwierdzenie"]
      ],
      result: {
        summary: "Nowe zamówienie na budowę przy ul. Lipowej 68 w Warszawie: 3 pozycje, dostawa 15 października do 10:00. Są wszystkie potrzebne informacje.",
        customer: "Rytm Budowa sp. z o.o.", status: "ready", delivery: "15 paź. do 10:00, ul. Lipowa 68",
        items: [["Cement CEM II/A-LL 42,5 R, 25 kg", "40 worków", "720,00 zł"], ["Pręty zbrojeniowe B500SP Ø12", "1,2 t", "4 320,00 zł"], ["Bloczki betonowe 25 cm", "6 pal.", "3 960,00 zł"]],
        missing: [],
        reply: { subject: "RE: Zamówienie na budowę przy ul. Lipowej", body: "Dzień dobry,\n\ndziękujemy za zamówienie. Potwierdzamy:\n- cement CEM II/A-LL 42,5 R, 40 worków: 720,00 zł\n- pręty zbrojeniowe B500SP Ø12, 1,2 t: 4 320,00 zł\n- bloczki betonowe 25 cm, 6 palet: 3 960,00 zł\nRazem: 9 000,00 zł netto\n\nDostawa 15 października do godz. 10:00 na ul. Lipową 68 w Warszawie. Kierowca zadzwoni wcześniej do pana Marcina.\nFakturę wystawimy na Rytm Budowa sp. z o.o.\n\nMiłego dnia!" }
      }
    },
    {
      id: "freight", fromName: "Laura Wiśniewska", fromEmail: "laura@czystoscplus.pl", time: "09:15",
      subject: "Transport do Berlina",
      body: "Dzień dobry,\n\npotrzebujemy przewieźć 4 europalety (około 1 800 kg) z naszego magazynu w Poznaniu do Berlina. Załadunek możliwy w przyszły wtorek po południu. Towar: chemia gospodarcza, bez materiałów niebezpiecznych.\n\nJaka byłaby cena i czy dostawa w środę jest możliwa?\n\nLaura Wiśniewska\nCzystość Plus sp. z o.o.",
      steps: [
        ["mail", "Mail przeczytany: prośba o wycenę transportu"],
        ["crm", "Nowy klient, karta utworzona: Czystość Plus sp. z o.o."],
        ["mail", "Ładunek odczytany: 4 europalety, około 1 800 kg, bez materiałów niebezpiecznych"],
        ["mail", "Brakuje 3 informacji, bez których nie da się policzyć ceny"],
        ["sheet", "Zapytanie zapisane w tabeli ze statusem „Brak danych”"],
        ["mail", "Odpowiedź z pytaniami gotowa, czeka na Twoje zatwierdzenie"]
      ],
      result: {
        summary: "Prośba o wycenę: 4 europalety (około 1 800 kg) Poznań → Berlin, załadunek w przyszły wtorek po południu, dostawa najlepiej w środę.",
        customer: "Czystość Plus sp. z o.o.", status: "waiting", delivery: "Załadunek wt., dostawa śr.",
        items: [["Transport Poznań → Berlin, chemia gospodarcza (bez materiałów niebezpiecznych), około 1 800 kg", "4 pal.", "-"]],
        missing: ["Dokładny adres załadunku w Poznaniu", "Adres dostawy w Berlinie i osoba do kontaktu na miejscu", "Czy palety można piętrować (i jaką mają wysokość)"],
        reply: { subject: "RE: Transport do Berlina", body: "Dzień dobry,\n\ndziękujemy za zapytanie. Aby podać dokładną cenę i potwierdzić dostawę w środę, potrzebujemy jeszcze:\n1. dokładnego adresu załadunku w Poznaniu,\n2. adresu dostawy w Berlinie i osoby do kontaktu na miejscu,\n3. informacji, czy palety można piętrować i jaką mają wysokość.\n\nGdy tylko je otrzymamy, wyślemy cenę w ciągu godziny.\n\nMiłego dnia!" }
      }
    },
    {
      id: "cafe", fromName: "Ania", fromEmail: "ania@kawiarnia-poranek.pl", time: "10:02",
      subject: "zamówienie",
      body: "hej, to samo co ostatnio, tylko kawy dwa razy więcej 🙂 i dorzućcie 2 kartony papierowych kubków 300 ml. macie napój owsiany? jak tak, to 12 sztuk.\ndostawa jak zwykle\n\nAnia, kawiarnia Poranek",
      steps: [
        ["mail", "Mail przeczytany: ponowne zamówienie"],
        ["crm", "Klient znaleziony w CRM: kawiarnia Poranek, ul. Dworcowa 10, Bydgoszcz"],
        ["crm", "Znalezione ostatnie zamówienie nr 1042: kawa 6 kg, cukier w saszetkach 2 kartony"],
        ["stock", "Stany sprawdzone: napój owsiany jest dostępny (34 sztuki)"],
        ["sheet", "Zamówienie zapisane: 4 wiersze, 1 470,00 zł netto"],
        ["mail", "Odpowiedź na pytanie gotowa, czeka na Twoje zatwierdzenie"]
      ],
      result: {
        summary: "Ponowne zamówienie jak nr 1042, z podwójną ilością kawy, a do tego kubki i napój owsiany. Zwykły adres i dzień dostawy.",
        customer: "Kawiarnia Poranek", status: "ready", delivery: "Wtorek, ul. Dworcowa 10",
        items: [["Kawa ziarnista „Espresso”, 1 kg (jak nr 1042 × 2)", "12 szt.", "1 020,00 zł"], ["Cukier w saszetkach, 1 000 szt. (jak nr 1042)", "2 kartony", "96,00 zł"], ["Kubki papierowe 300 ml, 1 000 szt.", "2 kartony", "240,00 zł"], ["Napój owsiany Barista, 1 l", "12 szt.", "114,00 zł"]],
        missing: [],
        reply: { subject: "RE: zamówienie", body: "Cześć Aniu,\n\nmamy Twoje zamówienie:\n- kawa „Espresso” 1 kg: 12 szt. (dwa razy więcej niż ostatnio)\n- cukier w saszetkach: 2 kartony\n- kubki papierowe 300 ml: 2 kartony\n- napój owsiany Barista 1 l: 12 szt. (tak, mamy!)\nRazem: 1 470,00 zł netto\n\nDostawa jak zwykle we wtorek na ul. Dworcową 10.\n\nMiłego dnia!" }
      }
    }
  ],

  faq: {},
  heroWords: ["biuro"],
  aboutLabel: "/ O NAS",
  aboutWords: ["agencja"]
}
