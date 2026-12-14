from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
import webbrowser


def main():
    app_directory = Path(__file__).resolve().parent
    handler = partial(SimpleHTTPRequestHandler, directory=str(app_directory))
    try:
        server = ThreadingHTTPServer(("127.0.0.1", 18743), handler)
    except OSError as error:
        print(f"Kunne ikke starte appen: {error}")
        print("Kontroller om appen allerede er åpen, og prøv igjen.")
        input("Trykk Enter for å lukke.")
        return 1

    url = "http://127.0.0.1:18743/Mine-matkvitteringer.html"
    print("Mine matkvitteringer kjører på denne PC-en.")
    print(f"Åpne {url} hvis nettleseren ikke åpnes automatisk.")
    print("La dette vinduet være åpent mens du bruker appen. Lukk det når du er ferdig.")
    try:
        if not webbrowser.open(url):
            print("Nettleseren kunne ikke åpnes automatisk. Bruk adressen over.")
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nAppen er avsluttet.")
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
