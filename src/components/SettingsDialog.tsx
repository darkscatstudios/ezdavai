import { RotateCcw, Save, Trash2, Volume2, VolumeX } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { GOAL_OPTIONS } from "../data/goalOptions";
import { useApp } from "../state/AppStateProvider";
import { Modal } from "./Modal";

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsDialog({ open, onClose }: SettingsDialogProps) {
  const { state, dispatch } = useApp();
  const [name, setName] = useState(state.profile.name);
  const [goal, setGoal] = useState(state.profile.dailyGoal);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (open) {
      setName(state.profile.name);
      setGoal(state.profile.dailyGoal);
      setConfirmReset(false);
    }
    // Solo cuando se abre: no pisa lo que la persona está escribiendo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    dispatch({ type: "profile/update", name, dailyGoal: goal });
    onClose();
  }

  function handleReset() {
    dispatch({ type: "reset", now: Date.now() });
    setConfirmReset(false);
    onClose();
    window.location.hash = "#/inicio";
  }

  return (
    <Modal open={open} onClose={onClose} title="Tu perfil y ajustes" eyebrow="A tu manera">
      <form className="settings-form" onSubmit={handleSubmit} autoComplete="off">
        <label className="field-label" htmlFor="settings-name">
          ¿Cómo quieres que te llamemos? <span>Opcional · solo en este navegador</span>
        </label>
        <input
          id="settings-name"
          name="nickname"
          type="text"
          className="text-input"
          placeholder="Un apodo (opcional)"
          value={name}
          maxLength={40}
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => setName(event.target.value)}
        />

        <fieldset className="settings-goal-fieldset">
          <legend className="field-label">Meta diaria</legend>
          <div className="settings-goal-grid">
            {GOAL_OPTIONS.map((option) => (
              <label key={option.xp} className={`settings-goal${goal === option.xp ? " is-selected" : ""}`}>
                <input type="radio" name="settings-goal" value={option.xp} checked={goal === option.xp} onChange={() => setGoal(option.xp)} />
                <strong>{option.minutes} min</strong>
                <span>{option.xp} XP</span>
                <small>{option.label}</small>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="settings-toggle-row">
          <span className="settings-toggle-icon" aria-hidden="true">
            {state.settings.sound ? <Volume2 size={19} /> : <VolumeX size={19} />}
          </span>
          <span className="settings-toggle-copy">
            <strong>Sonidos de la app</strong>
            <small>Pequeños pitidos al acertar, fallar o terminar.</small>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={state.settings.sound}
            aria-label="Sonidos de la app"
            className={`switch${state.settings.sound ? " is-on" : ""}`}
            onClick={() => dispatch({ type: "settings/sound", value: !state.settings.sound })}
          >
            <span />
          </button>
        </div>

        <div className="settings-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary">
            <Save size={17} aria-hidden="true" /> Guardar cambios
          </button>
        </div>
      </form>

      <div className={`danger-zone${confirmReset ? " is-confirming" : ""}`}>
        {!confirmReset ? (
          <>
            <div>
              <strong>Empezar de cero</strong>
              <p>Borra tu XP, lecciones, tarjetas y bitácora de este navegador.</p>
            </div>
            <button type="button" className="btn btn-danger-outline btn-sm" onClick={() => setConfirmReset(true)}>
              <Trash2 size={15} aria-hidden="true" /> Borrar progreso
            </button>
          </>
        ) : (
          <>
            <div>
              <strong>¿Seguro? No se puede deshacer.</strong>
              <p>Perderás todo tu progreso guardado en este navegador.</p>
            </div>
            <div className="danger-actions">
              <button type="button" className="btn btn-danger btn-sm" onClick={handleReset}>
                <RotateCcw size={15} aria-hidden="true" /> Sí, borrar todo
              </button>
              <button type="button" className="btn btn-light btn-sm" onClick={() => setConfirmReset(false)}>
                No, conservar
              </button>
            </div>
          </>
        )}
      </div>
          <p className="settings-foot">ezdavai · v1.4.1 · Darks Cat Studios · Tus datos se quedan en este navegador. No hay cuentas ni servidor.</p>
    </Modal>
  );
}
