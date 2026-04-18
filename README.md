# Ticket app

## Opis projektu
Projekt polega na stworzeniu webowej aplikacji do zarządzania zgłoszeniami (ticketami), umożliwiającej komunikację pomiędzy członkami zespołu lub pomiędzy klientem a firmą. System pozwala użytkownikom tworzyć zgłoszenia, śledzić ich status oraz prowadzić rozmowę w ramach danego zgłoszenia. Każdy ticket reprezentuje konkretny problem, zadanie lub zapytanie i zawiera historię wiadomości, dzięki czemu wszystkie informacje dotyczące danej sprawy znajdują się w jednym miejscu.

System może być wykorzystywany na przykład jako:
- prosty helpdesk dla klientów
- narzędzie do zarządzania zadaniami w zespole
- system komunikacji pomiędzy klientem a firmą

## Funkcjonalności systemu
Aplikacja umożliwia:
- tworzenie nowych ticketów
- przypisywanie ticketów do użytkowników lub zespołów
- zmianę statusu zgłoszenia (np. open, in progress, resolved, closed)
- prowadzenie rozmowy w ramach ticketu
- dodawanie załączników do wiadomości
- przeglądanie listy zgłoszeń wraz z ich aktualnym statusem

Każdy ticket zawiera:
- tytuł i opis problemu
- aktualny status
- osobę odpowiedzialną
- historię wiadomości (czat)
- ewentualne załączniki

## Wykorzystane technologie chmurowe

### Firebase

Firebase został wykorzystany jako główna platforma backendowa aplikacji.

Służy do:
- uwierzytelniania użytkowników (Firebase Authentication)
- przechowywania danych aplikacji w bazie Firestore
- synchronizacji danych w czasie rzeczywistym

Dzięki temu użytkownicy widzą natychmiast:
- nowe wiadomości w ticketach
- zmiany statusów zgłoszeń
- aktualizacje przypisań ticketów
- Google Cloud Storage

Google Cloud Storage służy do przechowywania plików przesyłanych przez użytkowników.

W systemie mogą to być na przykład:
- zrzuty ekranu problemów
- dokumenty związane ze zgłoszeniem
- inne załączniki

Pliki są przechowywane w chmurze, a w bazie danych zapisywany jest jedynie odnośnik do pliku.

### Google Cloud Functions

Cloud Functions zostały wykorzystane do implementacji logiki backendowej działającej w modelu serverless.

Funkcje są automatycznie wywoływane w odpowiedzi na zdarzenia w systemie, takie jak:
- utworzenie nowego ticketu
- dodanie wiadomości do ticketu
- zmiana statusu zgłoszenia
- przesłanie pliku
- Przykładowe zastosowania funkcji:
- wysyłanie powiadomień o nowych wiadomościach
- automatyczne przypisywanie ticketów do zespołów
- logowanie zmian statusu
- walidacja danych

Dzięki temu logika biznesowa systemu jest oddzielona od części frontendowej aplikacji.
