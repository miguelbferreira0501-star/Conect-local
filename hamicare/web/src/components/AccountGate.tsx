// Tela de criar conta (obrigatória): aparece no fim do começo, antes do Plus, e para quem já usa o app sem
// conta. A conta guarda o progresso na nuvem (trocar ou perder o celular não apaga o Lumbi), libera os
// amigos e os lembretes e é onde o Plus fica registrado. Só some com a conta criada; se o servidor estiver
// fora do ar, aparece "continuar por agora" para ninguém ficar preso.
// São duas telas na mesma paisagem: escolher (criar ou entrar) e preencher (a folha branca com os campos).
import { useState } from 'react';
import { ChevronLeft, Mail } from 'lucide-react';
import { AuthForm, type AuthResult } from '../screens/Account';
import { useApp } from '../lib/store';
import { openLegal } from './Legal';
import type { User } from '../lib/account';
import type { PetGender } from '../types';
import paisagem from '../assets/onboarding/conta-trilha.webp';

export function AccountGate({ petName, gender, name, ageGroup, initialMode = 'criar', onDone, onBack, onSkip }: {
  fur?: string;
  petName?: string;
  gender?: PetGender;
  name?: string;
  ageGroup?: User['ageGroup'];
  initialMode?: 'criar' | 'entrar';
  onDone?: (r: AuthResult) => void;
  onBack?: () => void;
  onSkip?: () => void;
}) {
  const s = useApp();
  const [offline, setOffline] = useState(false);
  // quem tocou em "Já tem uma conta?" nas boas-vindas cai direto nos campos
  const direto = initialMode === 'entrar';
  const [modo, setModo] = useState<'criar' | 'entrar' | null>(direto ? 'entrar' : null);
  const pet = (petName ?? s.pet.name).trim() || 'Lumbi';
  const g = gender ?? s.pet.gender;
  // "o Lumbi", "a Mel" ou só o nome, conforme o que a pessoa escolheu
  const o = g === 'menina' ? 'a ' : g === 'menino' ? 'o ' : '';
  const volta = modo && !direto ? () => setModo(null) : onBack;
  return (
    <div className={`ag ${modo ? 'is-form' : ''}`} role="dialog" aria-modal="true" aria-labelledby="ag-title">
      {volta && (
        <button className="ag-back" onClick={volta} aria-label="Voltar">
          <ChevronLeft size={22} />
        </button>
      )}
      <div className="ag-cena" aria-hidden="true">
        <img src={paisagem} alt="" draggable={false} />
      </div>
      {!modo ? (
        <>
          <div className="ag-topo">
            <span className="ag-marca" aria-hidden="true">Lumbi</span>
            <h1 id="ag-title">Crie sua conta para guardar {o}{pet} na nuvem</h1>
          </div>
          <div className="ag-acoes">
            <button className="ag-criar" onClick={() => setModo('criar')}>
              <Mail size={21} aria-hidden="true" /> Criar conta com e-mail
            </button>
            <button className="ag-entrar" onClick={() => setModo('entrar')}>
              Já tenho uma conta
            </button>
            <p className="ag-legal">
              <button onClick={() => openLegal('termos')}>Termos de uso</button> e <button onClick={() => openLegal('privacidade')}>Política de privacidade</button>
            </p>
          </div>
        </>
      ) : (
        <div className="ag-folha">
          <div className="ag-card">
            <AuthForm key={modo} gate name={name} ageGroup={ageGroup} initialMode={modo} onDone={onDone} onOffline={() => setOffline(true)} />
            {offline && onSkip && (
              <button className="ag-skip" onClick={onSkip}>
                Continuar sem conta por agora
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
