"""Entrenos inventados para las pruebas. Aquí no va nunca la copia real de nadie."""
import datetime as dt

HOY = dt.date.today()
EJ = {'press_banca': ('Press banca', 60, 8), 'curl_barra': ('Curl con barra', 25, 10), 'sentadilla': ('Sentadilla', 80, 8)}


def copia(semanas=12, quien='Prueba'):
    regs, ses = [], []
    for s in range(semanas, 0, -1):
        for hace in (s * 7, s * 7 - 3):
            f = (HOY - dt.timedelta(hace)).isoformat()
            for ej, (nombre, kg, reps) in EJ.items():
                peso = kg + (semanas - s) * 2.5
                regs.append(dict(fecha=f, dia='X', ej=ej, nombre=nombre, series=[dict(kg=peso, reps=reps), dict(kg=peso, reps=reps - 1)]))
            ses.append(dict(fecha=f, dia='X', min=50, series=6, vol=0, prs=[]))
    dia = dict(id='X', nombre='Cuerpo entero', ejercicios=[dict(id=e, nombre=v[0], series=2, reps='6-10', notas='') for e, v in EJ.items()])
    return dict(v=1, rutina=dict(orden=['X'], objetivo=2, semana=None, dias=[dia]), regs=regs, sesiones=ses, vistoIntro=True, saltarCarga=True,
                quien=quien, sexo='h', peso=[dict(fecha=HOY.isoformat(), kg=75)], entradaDia='2030-01-01', aj=dict(descanso=180, inc=2.5, barra=20))
