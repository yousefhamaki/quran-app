/**
 * German for the app's own bilingual content (features, tajweed rules, the 99 Names, occasions, surah name meanings…),
 * looked up by the English text. Anything not listed here is shown in English.
 * (No imports on purpose, so this file can be unit-tested with plain Node.)
 */
export const DE_CONTENT: Record<string, string> = {
  // ---- features (search on the More screen)
  'Mushaf view': 'Mushaf-Ansicht', 'Read page by page': 'Seite für Seite lesen',
  'Tajweed Mushaf': 'Tadschwid-Mushaf', 'Decorated pages with coloured tajweed rules': 'Verzierte Seiten mit farbigen Tadschwid-Regeln',
  'Text size': 'Textgröße', 'Make the ayahs larger or smaller': 'Verse größer oder kleiner darstellen',
  'Wide Quran font': 'Breite Koranschrift', 'A wide font for the ayahs': 'Eine breite Schrift für die Verse',
  'Show translation': 'Übersetzung anzeigen', 'Show the translation under each ayah': 'Zeigt die Übersetzung unter jedem Vers',
  'Tajweed colours': 'Tadschwid-Farben', 'Colour letters by tajweed rule': 'Färbt Buchstaben nach der Tadschwid-Regel',
  'Word highlight': 'Worthervorhebung', 'Follows the word being recited': 'Folgt dem rezitierten Wort',
  'Tafsir': 'Tafsir', 'Choose the default tafsir': 'Standard-Tafsir wählen',
  'Memorize mode': 'Lernmodus', 'Hide the ayahs to recite from memory': 'Verdeckt die Verse zum auswendigen Rezitieren',
  'Continue reading': 'Weiterlesen', 'Go back to where you stopped': 'Zurück zu deiner letzten Stelle',
  'Default reciter': 'Standard-Rezitator', 'Choose and pin your reciters': 'Rezitatoren wählen und anheften',
  'Repeat ayah': 'Vers wiederholen', 'Play each ayah several times': 'Jeden Vers mehrmals abspielen',
  'Pause between ayahs': 'Pause zwischen den Versen', 'Silence so you can repeat it yourself': 'Stille, damit du selbst wiederholen kannst',
  'Playback speed': 'Wiedergabetempo', 'Slower or faster recitation': 'Langsamere oder schnellere Rezitation',
  'Sleep timer': 'Schlaf-Timer', 'Stops playing after a set time': 'Stoppt die Wiedergabe nach einer bestimmten Zeit',
  'Auto next surah': 'Automatisch zur nächsten Sure', 'Keeps going with the next surah': 'Spielt mit der nächsten Sure weiter',
  'Repeat a range': 'Bereich wiederholen', 'Loop ayahs 5 to 9 as one block': 'Verse 5 bis 9 als einen Block wiederholen',
  'Download surahs': 'Suren herunterladen', 'Pick surahs or a juz': 'Suren oder einen Dschuz wählen',
  'Download the whole Quran': 'Ganzen Koran herunterladen', 'The whole Quran in one go': 'Der ganze Koran auf einmal',
  'Khatmah planner': 'Chatma-Planer', 'Finish the Quran in N days': 'Den Koran in N Tagen lesen',
  'Khatmah reminder': 'Chatma-Erinnerung', 'A daily notification with the portion': 'Tägliche Benachrichtigung mit dem Abschnitt',
  'Completed khatmahs': 'Abgeschlossene Chatmas', 'Your finished khatmahs': 'Deine beendeten Chatmas',
  'Reading streak': 'Leseserie', 'Days in a row you read': 'Tage in Folge, an denen du gelesen hast',
  'Ayah of the day': 'Vers des Tages', 'A new ayah every day': 'Jeden Tag ein neuer Vers',
  'Daily reminder': 'Tägliche Erinnerung', 'A notification with the ayah of the day': 'Eine Benachrichtigung mit dem Vers des Tages',
  'Home-screen widget': 'Widget für den Startbildschirm', 'Ayah of the day on your home screen': 'Vers des Tages auf dem Startbildschirm',
  'Memorization plan': 'Lernplan', 'What to learn and review today': 'Was heute zu lernen und zu wiederholen ist',
  'Prayer times': 'Gebetszeiten', 'Countdown to the next prayer': 'Countdown bis zum nächsten Gebet',
  'Times table': 'Zeitentabelle', 'Fajr, sunrise, iqama, middle of the night': 'Fadschr, Sonnenaufgang, Iqama, Mitte der Nacht',
  'Qibla': 'Qibla', 'Direction of the Kaaba': 'Richtung der Kaaba',
  'Prayer notifications and adhan': 'Gebetsbenachrichtigungen und Adhan', 'A reminder before and the adhan at prayer time': 'Eine Erinnerung vorher und der Adhan zur Gebetszeit',
  'Iqama times': 'Iqama-Zeiten', 'Minutes between the adhan and the iqama': 'Minuten zwischen Adhan und Iqama',
  'Calculation method and location': 'Berechnungsmethode und Standort', 'Choose the method, madhab and your location': 'Methode, Rechtsschule und Standort wählen',
  'Hijri calendar': 'Hidschri-Kalender', 'Hijri date and occasions': 'Hidschri-Datum und Anlässe',
  'Adhkar and duas': 'Adhkar und Bittgebete', 'Morning, evening, after prayer, sleep': 'Morgens, abends, nach dem Gebet, vor dem Schlafen',
  'Tajweed lessons': 'Tadschwid-Lektionen', 'The tajweed rules with examples from the Quran': 'Die Tadschwid-Regeln mit Beispielen aus dem Koran',
  'Tasbih counter': 'Tasbih-Zähler', 'Count your dhikr with a tap': 'Zähle deinen Dhikr durch Tippen',
  'Names of Allah': 'Namen Allahs', 'The 99 names, their meanings and a name of the day': 'Die 99 Namen, ihre Bedeutung und ein Name des Tages',
  'Dua for completing the Quran': 'Bittgebet zum Abschluss des Korans', 'Make dua after finishing the Quran': 'Bittgebet nach dem Lesen des ganzen Korans',
  'Theme (light / dark)': 'Design (hell / dunkel)', 'Light or dark mode': 'Heller oder dunkler Modus',
  'Language': 'Sprache', 'Arabic, English or German': 'Arabisch, Englisch oder Deutsch',
  'Privacy policy': 'Datenschutzerklärung', 'No account, no ads, no tracking': 'Kein Konto, keine Werbung, kein Tracking',
  'Setup guide': 'Einrichtung', 'Language, reciter, prayer times and goal': 'Sprache, Rezitator, Gebetszeiten und Ziel',

  // ---- Hijri months and occasions
  'Safar': 'Safar', 'Muharram': 'Muharram', 'Rabi al-Awwal': 'Rabi al-auwal', 'Rabi al-Thani': 'Rabi ath-thani',
  'Jumada al-Awwal': 'Dschumada al-ula', 'Jumada al-Thani': 'Dschumada al-achira', 'Rajab': 'Radschab', 'Shaban': 'Schaban',
  'Ramadan': 'Ramadan', 'Shawwal': 'Schawwal', 'Dhu al-Qadah': 'Dhu al-Qada', 'Dhu al-Hijjah': 'Dhu al-Hiddscha',
  'Islamic New Year': 'Islamisches Neujahr', 'Day of Ashura': 'Aschura-Tag', 'Mawlid (by some)': 'Maulid (nach einer Ansicht)',
  'Isra and Miraj (by some)': 'Isra und Miradsch (nach einer Ansicht)', 'Mid-Shaban': 'Mitte Schaban', 'First of Ramadan': 'Erster Ramadan',
  'Laylat al-Qadr (sought in the odd nights)': 'Lailat al-Qadr (in den ungeraden Nächten zu suchen)',
  'Eid al-Fitr': 'Eid al-Fitr (Fest des Fastenbrechens)', 'Day of Arafah': 'Tag von Arafa', 'Eid al-Adha': 'Eid al-Adha (Opferfest)',

  // ---- prayer calculation methods
  'Muslim World League': 'Islamische Weltliga', 'Egyptian General Authority of Survey': 'Ägyptische Vermessungsbehörde',
  'Umm Al-Qura (Makkah)': 'Umm al-Qura (Mekka)', 'University of Islamic Sciences, Karachi': 'Universität für Islamische Wissenschaften, Karatschi',
  'North America (ISNA)': 'Nordamerika (ISNA)', 'Kuwait': 'Kuwait', 'Qatar': 'Katar', 'Dubai': 'Dubai', 'Turkey (Diyanet)': 'Türkei (Diyanet)',
  'Singapore': 'Singapur', 'Tehran': 'Teheran', 'Moonsighting Committee': 'Moonsighting Committee',

  // ---- tafsir sources and tasbih
  'Al-Muyassar (Arabic)': 'Al-Muyassar (Arabisch)', 'As-Saadi (Arabic)': 'As-Saadi (Arabisch)', 'Ibn Kathir (Arabic)': 'Ibn Kathir (Arabisch)', 'Ibn Kathir (English)': 'Ibn Kathir (Englisch)',
  'SubhanAllah': 'Subhanallah', 'Alhamdulillah': 'Alhamdulillah', 'Allahu Akbar': 'Allahu akbar', 'La ilaha illa Allah': 'La ilaha illa Allah',
  'Astaghfirullah': 'Astaghfirullah', 'Salawat on the Prophet ﷺ': 'Segenswünsche für den Propheten ﷺ', 'La hawla wa la quwwata illa billah': 'La haula wa la quwwata illa billah', 'Free counter': 'Freier Zähler',

  // ---- tajweed rules (legend)
  'Natural madd (2)': 'Natürlicher Madd (2)', 'Permissible madd (2, 4, 6)': 'Zulässiger Madd (2, 4, 6)', 'Necessary madd (6)': 'Notwendiger Madd (6)', 'Obligatory madd (4–5)': 'Verbundener Madd (4–5)',
  'Ghunnah (nasal)': 'Ghunna (nasal)', 'Qalqalah (echo)': 'Qalqala (Nachhall)', 'Ikhfa (hiding)': 'Ichfa (Verbergen)', 'Ikhfa shafawi': 'Ichfa schafawi',
  'Idgham with ghunnah': 'Idgham mit Ghunna', 'Idgham without ghunnah': 'Idgham ohne Ghunna', 'Idgham shafawi': 'Idgham schafawi', 'Idgham mutajanisayn': 'Idgham mutadschanisain',
  'Idgham mutaqaribayn': 'Idgham mutaqaribain', 'Iqlab (conversion)': 'Iqlab (Umwandlung)', 'Hamzat wasl (not pronounced)': 'Hamzat al-wasl (nicht gesprochen)', 'Lam shamsiyah': 'Lam schamsiya', 'Silent letter': 'Stummer Buchstabe',

  // ---- tajweed lessons
  'Noon sakinah and tanween': 'Nun sakina und Tanwin', 'Meem sakinah': 'Mim sakina', 'Ghunnah': 'Ghunna', 'Qalqalah': 'Qalqala', 'Madd (lengthening)': 'Madd (Dehnung)', 'Lam and hamzat wasl': 'Lam und Hamzat al-wasl', 'Merging similar letters': 'Verschmelzung ähnlicher Buchstaben',
  'Idhhar (clear pronunciation)': 'Idhhar (deutliche Aussprache)',
  'A noon sakinah or tanween followed by one of the six throat letters.': 'Auf ein Nun sakina oder Tanwin folgt einer der sechs Kehlbuchstaben.',
  'Say the noon clearly, with no ghunnah and no merging.': 'Sprich das Nun deutlich aus, ohne Ghunna und ohne Verschmelzung.',
  'A noon sakinah or tanween at the end of a word, followed by ي ن م or و at the start of the next word.': 'Auf ein Nun sakina oder Tanwin am Wortende folgt ي ن م oder و am Anfang des nächsten Wortes.',
  'The noon merges into the next letter, with a ghunnah of two counts.': 'Das Nun verschmilzt mit dem folgenden Buchstaben, mit einer Ghunna von zwei Zählzeiten.',
  'A noon sakinah or tanween followed by lam or ra.': 'Auf ein Nun sakina oder Tanwin folgt Lam oder Ra.',
  'The noon merges completely into the lam or ra, with no ghunnah.': 'Das Nun verschmilzt vollständig mit dem Lam oder Ra, ohne Ghunna.',
  'A noon sakinah or tanween followed by ba.': 'Auf ein Nun sakina oder Tanwin folgt Ba.',
  'The noon turns into a hidden meem, with a ghunnah of two counts.': 'Das Nun wird zu einem verborgenen Mim, mit einer Ghunna von zwei Zählzeiten.',
  'A noon sakinah or tanween followed by one of fifteen letters.': 'Auf ein Nun sakina oder Tanwin folgt einer von fünfzehn Buchstaben.',
  'The noon is said between clear and merged: light, with a ghunnah of two counts.': 'Das Nun wird zwischen deutlich und verschmolzen gesprochen: leicht, mit einer Ghunna von zwei Zählzeiten.',
  'Ikhfa shafawi (labial hiding)': 'Ichfa schafawi (Verbergen mit den Lippen)', 'A meem sakinah followed by ba.': 'Auf ein Mim sakina folgt Ba.',
  'The meem is hidden at the ba with a ghunnah of two counts; the lips meet gently.': 'Das Mim wird beim Ba verborgen, mit einer Ghunna von zwei Zählzeiten; die Lippen berühren sich sanft.',
  'Idgham shafawi (labial merging)': 'Idgham schafawi (Verschmelzung mit den Lippen)', 'A meem sakinah followed by another meem.': 'Auf ein Mim sakina folgt ein weiteres Mim.',
  'The first meem merges into the second, with a ghunnah of two counts.': 'Das erste Mim verschmilzt mit dem zweiten, mit einer Ghunna von zwei Zählzeiten.',
  'Idhhar shafawi (labial clarity)': 'Idhhar schafawi (deutliches Mim)', 'A meem sakinah followed by any letter except ba and meem.': 'Auf ein Mim sakina folgt ein beliebiger Buchstabe außer Ba und Mim.',
  'Say the meem clearly with no ghunnah, taking care not to hide it before waw or fa.': 'Sprich das Mim deutlich ohne Ghunna und achte darauf, es vor Waw oder Fa nicht zu verbergen.',
  'Ghunnah (nasal sound)': 'Ghunna (Nasallaut)', 'Every noon or meem with a shaddah.': 'Jedes Nun oder Mim mit Schadda.',
  'Said with a full ghunnah of two counts, the sound coming through the nose.': 'Mit einer vollen Ghunna von zwei Zählzeiten; der Laut kommt durch die Nase.',
  'When one of the letters ق ط ب ج د has a sukoon, or when you stop on it.': 'Wenn einer der Buchstaben ق ط ب ج د ein Sukun trägt oder du auf ihm anhältst.',
  'The letter is said with a light bounce and an echo at its point of articulation.': 'Der Buchstabe wird mit leichtem Nachfedern und Nachhall an seiner Artikulationsstelle gesprochen.',
  'Natural madd': 'Natürlicher Madd', 'A madd letter (alif after a fatha, waw after a damma, ya after a kasra) with no hamza or sukoon after it.': 'Ein Madd-Buchstabe (Alif nach Fatha, Waw nach Damma, Ya nach Kasra), auf den weder Hamza noch Sukun folgt.',
  'Lengthened by two counts only.': 'Wird nur um zwei Zählzeiten gedehnt.',
  'Connected madd': 'Verbundener Madd', 'A madd letter followed by a hamza in the same word.': 'Auf einen Madd-Buchstaben folgt im selben Wort ein Hamza.', 'Lengthened by four or five counts.': 'Wird um vier oder fünf Zählzeiten gedehnt.',
  'Separated madd and madd at a stop': 'Getrennter Madd und Madd beim Anhalten',
  'A madd letter ending a word with a hamza starting the next word, or a madd letter before a letter that is stopped on.': 'Ein Madd-Buchstabe am Wortende vor einem Hamza am Anfang des nächsten Wortes oder ein Madd-Buchstabe vor einem Buchstaben, auf dem angehalten wird.',
  'May be lengthened by two, four or six counts, depending on its kind and the recitation.': 'Kann je nach Art und Lesung um zwei, vier oder sechs Zählzeiten gedehnt werden.',
  'Necessary madd': 'Notwendiger Madd', 'A madd letter followed by a shaddah or sukoon in the same word.': 'Auf einen Madd-Buchstaben folgt im selben Wort Schadda oder Sukun.', 'Lengthened by six counts.': 'Wird um sechs Zählzeiten gedehnt.',
  'Lam shamsiyah (sun letters)': 'Lam schamsiya (Sonnenbuchstaben)', 'The lam of "al" followed by one of the sun letters.': 'Auf das Lam von „al“ folgt einer der Sonnenbuchstaben.', 'The lam is not pronounced and the next letter is doubled.': 'Das Lam wird nicht gesprochen und der nächste Buchstabe verdoppelt.',
  'Hamzat wasl (connecting hamza)': 'Hamzat al-wasl (Verbindungs-Hamza)', 'A hamza at the start of a word that is pronounced only when you begin with it.': 'Ein Hamza am Wortanfang, das nur gesprochen wird, wenn du mit ihm beginnst.', 'It drops out when the word is joined to the one before it.': 'Es entfällt, wenn das Wort mit dem vorherigen verbunden wird.',
  'Idgham of letters from the same place': 'Idgham von Buchstaben gleicher Artikulationsstelle', 'Two letters from the same point of articulation but with different qualities; the first is sakin, the second moves.': 'Zwei Buchstaben derselben Artikulationsstelle mit unterschiedlichen Eigenschaften; der erste trägt Sukun, der zweite einen Vokal.', 'The first letter merges into the second.': 'Der erste Buchstabe verschmilzt mit dem zweiten.',
  'Idgham of letters from nearby places': 'Idgham von Buchstaben naher Artikulationsstellen', 'Two letters close in their point of articulation or qualities; the first is sakin, the second moves.': 'Zwei Buchstaben mit naher Artikulationsstelle oder ähnlichen Eigenschaften; der erste trägt Sukun, der zweite einen Vokal.',

  // ---- adhkar titles and meanings
  'Morning adhkar': 'Adhkar am Morgen', 'Evening adhkar': 'Adhkar am Abend', 'After the prayer': 'Nach dem Gebet', 'Before sleep': 'Vor dem Schlafen', 'Duas from the Quran': 'Bittgebete aus dem Koran',
  'When waking up': 'Beim Aufwachen', 'Seeking forgiveness and repentance': 'Bitte um Vergebung und Reue', 'The virtue of tasbih, tahmid, tahlil and takbir': 'Der Vorzug von Tasbih, Tahmid, Tahlil und Takbir', 'Sending blessings on the Prophet ﷺ': 'Segenswünsche für den Propheten ﷺ', 'Dua for distress': 'Bittgebet in Bedrängnis', 'Dua for worry and sadness': 'Bittgebet bei Sorge und Trauer', 'Dua before the final salam': 'Bittgebet vor dem abschließenden Salam', 'Dua of Istikhara': 'Istichara-Bittgebet',
  'Ayat al-Kursi': 'Ayat al-Kursi (Thronvers)', 'Surah Al-Ikhlas': 'Sure Al-Ichlas', 'Surah Al-Falaq': 'Sure Al-Falaq', 'Surah An-Nas': 'Sure An-Nas', 'Tasbih': 'Tasbih', 'Glory be to Allah': 'Gepriesen sei Allah', 'Tahmid': 'Tahmid', 'All praise is for Allah': 'Alles Lob gebührt Allah', 'Takbir': 'Takbir', 'Allah is the Greatest': 'Allah ist der Größte', 'Tahlil': 'Tahlil',
  'There is no god but Allah alone, with no partner. His is the dominion and His is the praise, and He is over all things capable.': 'Es gibt keinen Gott außer Allah allein, Er hat keinen Partner. Ihm gehört die Herrschaft, Ihm gebührt das Lob, und Er hat zu allem die Macht.',
  'Tasbih, a hundred times': 'Tasbih, hundertmal', 'Glory and praise be to Allah': 'Gepriesen sei Allah, und Lob sei Ihm', 'Seeking forgiveness': 'Bitte um Vergebung', 'I seek forgiveness from Allah': 'Ich bitte Allah um Vergebung', 'After the salam': 'Nach dem Salam',
  'O Allah, You are Peace and from You comes peace. Blessed are You, Owner of majesty and honour.': 'O Allah, Du bist der Frieden, und von Dir kommt der Frieden. Segensreich bist Du, Besitzer von Majestät und Ehre.',
  'The last two ayahs of Al-Baqarah': 'Die letzten zwei Verse von Al-Baqara', 'When lying down': 'Beim Hinlegen', 'In Your name, O Allah, I die and I live': 'In Deinem Namen, o Allah, sterbe ich und lebe ich', 'Dua at the completion of the Quran': 'Bittgebet beim Abschluss des Korans',
  'Then begin again: Al-Fatiha': 'Dann von vorn beginnen: Al-Fatiha', 'and the opening of Al-Baqarah': 'und der Anfang von Al-Baqara', 'At the end of a gathering': 'Am Ende einer Zusammenkunft',
  'Glory and praise be to You, O Allah. I bear witness that there is no god but You. I seek Your forgiveness and turn to You in repentance.': 'Gepriesen seist Du, o Allah, und Lob sei Dir. Ich bezeuge, dass es keinen Gott gibt außer Dir. Ich bitte Dich um Vergebung und wende mich Dir reuevoll zu.',
  'Accept from us': 'Nimm es von uns an', 'Good in this world and the next': 'Gutes im Diesseits und im Jenseits', 'Do not hold us to account': 'Belange uns nicht', 'Steadfast hearts': 'Standhafte Herzen', 'The dua of Adam and Hawwa': 'Das Bittgebet von Adam und Hawwa', 'Establishing prayer and forgiveness': 'Verrichten des Gebets und Vergebung', 'For parents': 'Für die Eltern', 'Increase me in knowledge': 'Mehre mein Wissen', 'The dua of Yunus': 'Das Bittgebet von Yunus', 'Forgive and have mercy': 'Vergib und erbarme Dich', 'For family': 'Für die Familie', 'For our brothers in faith': 'Für unsere Geschwister im Glauben',

  'O Allah, have mercy on me through the Quran and make it for me a guide, a light, a guidance and a mercy. O Allah, remind me of what I forget of it, teach me what I do not know of it, and grant me its recitation night and day, and make it an argument in my favour, O Lord of the worlds.': 'O Allah, erbarme Dich meiner durch den Koran und mache ihn mir zum Führer, zum Licht, zur Rechtleitung und zur Barmherzigkeit. O Allah, erinnere mich an das, was ich davon vergessen habe, lehre mich, was ich davon nicht weiß, gewähre mir seine Rezitation bei Nacht und bei Tag und mache ihn zu einem Beweis für mich, o Herr der Welten.',
  'Making dua when you finish the Quran is recommended by many scholars. This wording is widely used but is not an authenticated hadith, so you may use it or any dua of your own.': 'Viele Gelehrte empfehlen ein Bittgebet nach dem Abschluss des Korans. Dieser Wortlaut ist weit verbreitet, aber kein gesicherter Hadith; du kannst ihn oder ein eigenes Bittgebet sprechen.',

  // ---- the 99 Names
  'The Most Gracious': 'Der Allerbarmer', 'The Most Merciful': 'Der Barmherzige', 'The King': 'Der König', 'The Most Holy': 'Der Heilige', 'The Source of Peace': 'Der Friede', 'The Granter of Security': 'Der Gewährer von Sicherheit', 'The Guardian': 'Der Wächter', 'The Almighty': 'Der Allmächtige', 'The Compeller': 'Der Bezwinger', 'The Supreme': 'Der Erhabene in Seiner Größe',
  'The Creator': 'Der Schöpfer', 'The Originator': 'Der Erschaffer', 'The Fashioner': 'Der Gestalter', 'The Constant Forgiver': 'Der stets Vergebende', 'The All-Subduer': 'Der Allbezwingende', 'The Bestower': 'Der Schenkende', 'The Provider': 'Der Versorger', 'The Opener': 'Der Öffnende', 'The All-Knowing': 'Der Allwissende', 'The Withholder': 'Der Zurückhaltende', 'The Expander': 'Der Gewährende',
  'The Abaser': 'Der Erniedrigende', 'The Exalter': 'Der Erhöhende', 'The Honorer': 'Der Ehrende', 'The Humiliator': 'Der Demütigende', 'The All-Hearing': 'Der Allhörende', 'The All-Seeing': 'Der Allsehende', 'The Judge': 'Der Richter', 'The Utterly Just': 'Der Gerechte', 'The Subtle One': 'Der Feinfühlige', 'The All-Aware': 'Der Allkundige', 'The Forbearing': 'Der Nachsichtige', 'The Magnificent': 'Der Gewaltige', 'The Great Forgiver': 'Der Allvergebende', 'The Most Appreciative': 'Der Dankbare', 'The Most High': 'Der Höchste', 'The Most Great': 'Der Große',
  'The Preserver': 'Der Bewahrer', 'The Sustainer': 'Der Ernährer', 'The Reckoner': 'Der Abrechnende', 'The Majestic': 'Der Majestätische', 'The Generous': 'Der Großzügige', 'The Watchful': 'Der Wachsame', 'The Responsive': 'Der Erhörende', 'The All-Encompassing': 'Der Allumfassende', 'The All-Wise': 'Der Allweise', 'The Loving': 'Der Liebevolle', 'The Glorious': 'Der Ruhmreiche', 'The Resurrector': 'Der Erweckende', 'The Witness': 'Der Zeuge', 'The Truth': 'Der Wahre', 'The Trustee': 'Der Sachwalter', 'The Strong': 'Der Starke', 'The Firm': 'Der Feste', 'The Protecting Friend': 'Der Schutzherr', 'The Praiseworthy': 'Der Lobenswürdige',
  'The Accounter': 'Der alles Erfassende', 'The Initiator': 'Der Beginnende', 'The Restorer': 'Der Wiederbringende', 'The Giver of Life': 'Der Lebensspender', 'The Bringer of Death': 'Der Sterbenlassende', 'The Ever-Living': 'Der Ewiglebende', 'The Self-Sustaining': 'Der Beständige', 'The Finder': 'Der Findende', 'The Noble': 'Der Edle', 'The One': 'Der Eine', 'The Unique': 'Der Einzige', 'The Eternal Refuge': 'Der ewige Zufluchtsort', 'The Able': 'Der Mächtige', 'The Powerful': 'Der Allgewaltige', 'The Expediter': 'Der Vorziehende', 'The Delayer': 'Der Aufschiebende', 'The First': 'Der Erste', 'The Last': 'Der Letzte', 'The Manifest': 'Der Offenbare', 'The Hidden': 'Der Verborgene', 'The Governor': 'Der Herrschende', 'The Supremely Exalted': 'Der Hocherhabene',
  'The Source of Goodness': 'Der Gütige', 'The Acceptor of Repentance': 'Der die Reue Annehmende', 'The Avenger': 'Der Vergeltende', 'The Pardoner': 'Der Verzeihende', 'The Compassionate': 'Der Mitfühlende', 'Owner of Sovereignty': 'Der Besitzer aller Herrschaft', 'Lord of Majesty and Generosity': 'Der Herr der Majestät und Ehre', 'The Equitable': 'Der gerecht Richtende', 'The Gatherer': 'Der Versammelnde', 'The Self-Sufficient': 'Der Unbedürftige', 'The Enricher': 'Der Reichmachende', 'The Preventer': 'Der Verwehrende', 'The Distressor': 'Der Schaden Zulassende', 'The Benefactor': 'Der Nutzen Gebende', 'The Light': 'Das Licht', 'The Guide': 'Der Rechtleitende', 'The Incomparable Originator': 'Der unvergleichliche Erschaffer', 'The Everlasting': 'Der Bleibende', 'The Inheritor': 'Der Erbe', 'The Guide to the Right Path': 'Der zum rechten Weg Führende', 'The Patient': 'Der Geduldige',

  // ---- meanings of the surah names (AlQuran Cloud's English)
  'The Opening': 'Die Eröffnende', 'The Cow': 'Die Kuh', 'The Family of Imraan': 'Die Familie Imrans', 'The Women': 'Die Frauen', 'The Table': 'Der Tisch', 'The Cattle': 'Das Vieh', 'The Heights': 'Die Höhen', 'The Spoils of War': 'Die Beute', 'The Repentance': 'Die Reue', 'Jonas': 'Jona', 'Hud': 'Hud', 'Joseph': 'Josef', 'The Thunder': 'Der Donner', 'Abraham': 'Abraham', 'The Rock': 'Al-Hidschr (das Felsental)', 'The Bee': 'Die Biene', 'The Night Journey': 'Die Nachtreise', 'The Cave': 'Die Höhle', 'Mary': 'Maria', 'Taa-Haa': 'Ta-Ha',
  'The Prophets': 'Die Propheten', 'The Pilgrimage': 'Die Pilgerfahrt', 'The Believers': 'Die Gläubigen', 'The Criterion': 'Die Unterscheidung', 'The Poets': 'Die Dichter', 'The Ant': 'Die Ameise', 'The Stories': 'Die Geschichten', 'The Spider': 'Die Spinne', 'The Romans': 'Die Römer', 'Luqman': 'Luqman', 'The Prostration': 'Die Niederwerfung', 'The Clans': 'Die Verbündeten', 'Sheba': 'Saba', 'Yaseen': 'Ya-Sin', 'Those drawn up in Ranks': 'Die sich Reihenden', 'The letter Saad': 'Der Buchstabe Sad', 'The Groups': 'Die Scharen', 'The Forgiver': 'Der Vergebende', 'Explained in detail': 'Ausführlich dargelegt', 'Consultation': 'Die Beratung', 'Ornaments of gold': 'Der Goldschmuck', 'The Smoke': 'Der Rauch', 'Crouching': 'Die Kniende', 'The Dunes': 'Die Sanddünen',
  'Muhammad': 'Muhammad', 'The Victory': 'Der Sieg', 'The Inner Apartments': 'Die Gemächer', 'The letter Qaaf': 'Der Buchstabe Qaf', 'The Winnowing Winds': 'Die Aufwirbelnden', 'The Mount': 'Der Berg', 'The Star': 'Der Stern', 'The Moon': 'Der Mond', 'The Beneficent': 'Der Allerbarmer', 'The Inevitable': 'Das unausweichliche Ereignis', 'The Iron': 'Das Eisen', 'The Pleading Woman': 'Die Streitende', 'The Exile': 'Die Versammlung', 'She that is to be examined': 'Die Geprüfte', 'The Ranks': 'Die Reihe', 'Friday': 'Der Freitag', 'The Hypocrites': 'Die Heuchler', 'Mutual Disillusion': 'Die gegenseitige Übervorteilung', 'Divorce': 'Die Scheidung', 'The Prohibition': 'Das Verbot', 'The Sovereignty': 'Die Herrschaft', 'The Pen': 'Das Schreibrohr', 'The Reality': 'Die Wahrheit', 'The Ascending Stairways': 'Die Aufstiegswege', 'Noah': 'Noah', 'The Jinn': 'Die Dschinn', 'The Enshrouded One': 'Der Eingehüllte', 'The Cloaked One': 'Der Zugedeckte', 'The Resurrection': 'Die Auferstehung', 'Man': 'Der Mensch',
  'The Emissaries': 'Die Entsandten', 'The Announcement': 'Die Kunde', 'Those who drag forth': 'Die Entreißenden', 'He frowned': 'Er runzelte die Stirn', 'The Overthrowing': 'Das Einrollen', 'The Cleaving': 'Das Zerbrechen', 'Defrauding': 'Die das Maß Verkürzenden', 'The Splitting Open': 'Das Zerreißen', 'The Constellations': 'Die Sternbilder', 'The Morning Star': 'Der Nachtstern', 'The Overwhelming': 'Die Überwältigende', 'The Dawn': 'Die Morgendämmerung', 'The City': 'Die Stadt', 'The Sun': 'Die Sonne', 'The Night': 'Die Nacht', 'The Morning Hours': 'Der Vormittag', 'The Consolation': 'Das Weiten', 'The Fig': 'Die Feige', 'The Clot': 'Das Anhängsel', 'The Power, Fate': 'Die Bestimmung', 'The Evidence': 'Der klare Beweis', 'The Earthquake': 'Das Beben', 'The Chargers': 'Die Rennenden', 'The Calamity': 'Das Verhängnis', 'Competition': 'Das Streben nach Mehr', 'The Declining Day, Epoch': 'Der Nachmittag, die Zeit', 'The Traducer': 'Der Stichler', 'The Elephant': 'Der Elefant', 'Quraysh': 'Quraisch', 'Almsgiving': 'Die Hilfeleistung', 'Abundance': 'Die Überfülle', 'The Disbelievers': 'Die Ungläubigen', 'Divine Support': 'Die Hilfe', 'The Palm Fibre': 'Die Palmfaser', 'Sincerity': 'Die Aufrichtigkeit', 'Mankind': 'Die Menschen',
};

/** The interface languages. Repeated here (and not imported) so plain-Node files can use it. */
export type ContentLang = 'ar' | 'en' | 'de';

/** The German text, or '' when there is none (searches look in it too). */
export const germanOf = (en: string): string => DE_CONTENT[en] ?? '';

/** Picks the text for the interface language; German falls back to English when it has no translation. */
export const localized = (lang: ContentLang, ar: string, en: string): string => (lang === 'ar' ? ar : lang === 'de' ? DE_CONTENT[en] ?? en.replace('· full surah', '· ganze Sure') : en);
