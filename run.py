import os
from pathlib import Path

import webview
import pygame

APP_DIR = Path(__file__).resolve().parent
APP_DATA_DIR = Path(
    os.environ.get("LOCALAPPDATA", Path.home() / "AppData" / "Local")
) / "PyCompta" / "WebView"
APP_DATA_DIR.mkdir(parents=True, exist_ok=True)


class PyComptaApi:
    def __init__(self):
        self.window = None

    def toggle_fullscreen(self):
        if self.window is not None:
            self.window.toggle_fullscreen()


api = PyComptaApi()

app_window = webview.create_window(
    title="Pycompta",
    url=(APP_DIR / "bg.html").as_uri(),
    fullscreen=True,
    js_api=api
)
api.window = app_window


def bind_alt_enter():
    app_window.evaluate_js(
        """
        (() => {
          if (window.__pycomptaAltEnterBound) return;
          window.__pycomptaAltEnterBound = true;

          window.addEventListener("keydown", (event) => {
            if (event.altKey && event.key === "Enter" && !event.repeat) {
              event.preventDefault();
              window.pywebview.api.toggle_fullscreen();
            }
          });
        })();
        """
    )


app_window.events.loaded += bind_alt_enter

webview.start(
    private_mode=False,
    storage_path=str(APP_DATA_DIR)
)