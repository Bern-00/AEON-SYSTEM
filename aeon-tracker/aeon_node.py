import pygetwindow as gw
import time
import socket
import requests
import getpass # Pour cacher le mot de passe quand tu le tapes

# --- CONFIGURATION AEON ---
SUPABASE_URL = "https://bnyegyhzslwblptjvngz.supabase.co"
# UTILISE LA CLE 'ANON' (Public) ici, pas la service_role !
SUPABASE_ANON_KEY = "sb_publishable_fafS3RNGPIVBdkB9jhuGqA_HAOr3dhf" 

NODE_NAME = socket.gethostname()

class AeonNode:
    def __init__(self):
        self.auth_token = None
        self.user_id = None

    def login(self):
        print("\n" + "="*40)
        print(" AEON SYSTEM : USER AUTHENTICATION")
        print("="*40)
        email = input("ID (Email) : ")
        password = getpass.getpass("CIPHER (Password) : ")

        url = f"{SUPABASE_URL}/auth/v1/token?grant_type=password"
        headers = {"apikey": SUPABASE_ANON_KEY, "Content-Type": "application/json"}
        payload = {"email": email, "password": password}

        try:
            response = requests.post(url, headers=headers, json=payload)
            res_data = response.json()
            
            if response.status_code == 200:
                self.auth_token = res_data['access_token']
                self.user_id = res_data['user']['id']
                print(f"\n✅ ACCÈS ACCORDÉ : Bienvenue Node {NODE_NAME}")
                return True
            else:
                print(f"\n❌ ÉCHEC D'IDENTIFICATION : {res_data.get('error_description', 'Erreur inconnue')}")
                return False
        except Exception as e:
            print(f"❌ ERREUR RÉSEAU : {e}")
            return False

    def sync_to_cloud(self, start_time, duration):
        url = f"{SUPABASE_URL}/rest/v1/calls"
        headers = {
            "apikey": SUPABASE_ANON_KEY,
            "Authorization": f"Bearer {self.auth_token}", # On utilise le jeton de l'utilisateur
            "Content-Type": "application/json",
            "Prefer": "return=minimal"
        }
        payload = {
            "start_time": start_time,
            "duration_minutes": round(duration, 2),
            "pc_name": NODE_NAME,
            "user_id": self.user_id # On lie l'appel à cet utilisateur précis
        }
        
        try:
            response = requests.post(url, headers=headers, json=payload)
            if response.status_code in [200, 201]:
                print(f"🚀 AEON SYNC : Données envoyées vers le cloud.")
            else:
                print(f"❌ ERREUR SYNC : {response.text}")
        except Exception as e:
            print(f"❌ ERREUR CONNEXION : {e}")

    def monitor(self):
        is_active = False
        start_ts = 0
        print(f"\n📡 NODE '{NODE_NAME}' EN VEILLE...")
        
        while True:
            titles = gw.getAllTitles()
            call_active = any("Voice call" in str(t) for t in titles)
            
            if call_active and not is_active:
                is_active = True
                start_ts = time.time()
                print(f"🔵 APPEL DÉTECTÉ ({time.strftime('%H:%M:%S')}) - Chrono actif.")
                
            elif not call_active and is_active:
                is_active = False
                duration = (time.time() - start_ts) / 60
                self.sync_to_cloud(time.strftime("%H:%M:%S"), duration)
                print(f"⚪ APPEL TERMINÉ. ({round(duration, 2)} min)")
                
            time.sleep(1)

if __name__ == "__main__":
    node = AeonNode()
    if node.login():
        node.monitor()