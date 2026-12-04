#!/usr/bin/env python3
"""BDC AI TEAM random discovery helper. JSON to stdout, no external API."""
import argparse, json, secrets

DOMAINS = {
    "press-office": ("Ufficio Stampa", ["Strategia media", "Comunicati", "Reputazione", "Pitch editoriali", "Eventi stampa", "Media monitor"]),
    "writers-room": ("Writers Room", ["Architettura narrativa", "Dialoghi", "Revisione critica", "Ricerca ambientazioni", "Editing stilistico", "Publishing"]),
    "office": ("Ufficio Digitale", ["Ricerca", "Business writing", "Controllo qualità", "Organizzazione", "Automazione", "Analisi decisioni"]),
    "marketing": ("Marketing Sprint", ["Posizionamento", "Creatività", "Misurazione", "Copy", "Social strategy", "Ricerca clienti"]),
    "customer-care": ("Customer Care", ["Knowledge base", "Customer empathy", "Service recovery", "QA conversazioni", "FAQ", "Workflow"]),
    "events": ("Event Studio", ["Concept", "Operations", "Fornitori", "Comunicazione", "Esperienza ospiti", "Controllo rischi"]),
    "learning": ("Learning Design", ["Instructional design", "Esercizi", "Valutazione", "Accessibilità", "Ricerca", "Facilitazione"]),
    "newsletter": ("Newsletter Studio", ["Ricerca notizie", "Voce editoriale", "Fact-check", "Cura rubriche", "Growth", "Editing"]),
}
NAMES = ["Bianca", "Antonio", "Laura", "Marco", "Marta", "Sofia", "Nina", "Riccardo", "Paolo", "Chiara", "Davide", "Teresa"]

def generate(domain=None, size=3):
    if size not in (3,5): raise ValueError('Team size must be 3 or 5')
    key = domain if domain in DOMAINS else secrets.choice(list(DOMAINS))
    title, roles = DOMAINS[key]
    selected = secrets.SystemRandom().sample(roles, size)
    names = secrets.SystemRandom().sample(NAMES, size)
    return {"domain":key,"title":"BDC " + title + " Team", "team_size":size,
            "lead":{"name":"Giovanni","role":"Coordinatore"},
            "coach":{"name":"Elena","role":"Coach d'uso e idee","always_present":True},
            "experts":[{"name":n,"role":r,"fictional":True} for n,r in zip(names,selected)],
            "note":"Bozza generata casualmente, da personalizzare e verificare prima della vendita."}

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--domain',choices=list(DOMAINS))
    parser.add_argument('--size',type=int,choices=(3,5),default=3)
    args=parser.parse_args()
    print(json.dumps(generate(args.domain,args.size),ensure_ascii=False,indent=2))
