
import os
import sys
import json
from waitress import serve
from jam.wsgi import create_application

import warnings

warnings.filterwarnings(
    "ignore",
    message=r"pkg_resources is deprecated as an API.*",
    category=UserWarning
)

# Get the directory where the executable is running
if getattr(sys, 'frozen', False):
    base_dir = sys._MEIPASS
else:
    base_dir = os.path.dirname(os.path.abspath(__file__))

# Create the WSGI application
application = create_application(base_dir)


def get_config_path():
    """Get config.json alongside the executable or script."""
    if getattr(sys, 'frozen', False):
        config_dir = os.path.dirname(sys.executable)
    else:
        config_dir = os.path.dirname(os.path.abspath(__file__))

    return os.path.join(config_dir, 'config.json')


def create_default_config(config_path):
    """Create a default config.json file."""
    default_config = {
        "host": "0.0.0.0",
        "port": 8080,
        "threads": 8,
        "debug": False
    }

    try:
        with open(config_path, 'w') as f:
            json.dump(default_config, f, indent=4)

        print("=" * 60)
        print(f"📝 Created default config file at: {config_path}")
        print("=" * 60)
        print("⚙️ To change the port or host:")
        print(f"   1. Open '{os.path.basename(config_path)}'")
        print("   2. Change the host or port values")
        print("   3. Save and restart the application")
        print("=" * 60)
        print(
            f"🚀 Starting server on "
            f"http://{default_config['host']}:{default_config['port']}"
        )
        print("=" * 60)

        return default_config

    except Exception as e:
        print(f"⚠️ Warning: Could not create config file: {e}")
        return default_config


def load_config(config_path):
    """Load config, creating defaults if necessary."""
    if not os.path.exists(config_path):
        return create_default_config(config_path)

    try:
        with open(config_path, 'r') as f:
            config = json.load(f)

        print(f"✅ Loaded config from: {config_path}")
        return config

    except Exception as e:
        print(f"⚠️ Warning: Could not read config file: {e}")
        print("📝 Using default settings...")
        return create_default_config(config_path)


if __name__ == "__main__":

    config_path = get_config_path()
    config = load_config(config_path)

    host = config.get("host", "0.0.0.0")
    port = config.get("port", 8080)
    threads = config.get("threads", 8)
    debug = config.get("debug", False)

    print("=" * 60)
    print("🚀 Starting Jam.py server (Waitress)")
    print(f"📍 URL: http://{host}:{port}")
    print(f"📁 Config: {config_path}")
    print(f"🐛 Debug mode: {debug}")
    print(f"🧵 Threads: {threads}")
    print("=" * 60)
    print("📊 Press Ctrl+C to stop the server")
    print("=" * 60)

    try:
        serve(
            application,
            host=host,
            port=port,
            threads=threads,
            ident="Jam.py Waitress Server"
        )
    except KeyboardInterrupt:
        print("\n🛑 Server stopped.")

