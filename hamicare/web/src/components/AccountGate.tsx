// Tela de criar conta (obrigatória): aparece no fim do começo, antes do Plus, e para quem já usa o app sem
// conta. A conta guarda o progresso na nuvem (trocar ou perder o celular não apaga o Lumbi), libera os
// amigos e os lembretes e é onde o Plus fica registrado. Só some com a conta criada; se o servidor estiver
// fora do ar, aparece "continuar por agora" para ninguém ficar preso.
import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { AuthForm, type AuthResult } from '../screens/Account';
import { useApp } from '../lib/store';
import type { User } from '../lib/account';
import type { PetGender } from '../types';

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
  const pet = (petName ?? s.pet.name).trim() || 'Lumbi';
  const g = gender ?? s.pet.gender;
  // "o Lumbi", "a Mel" ou só o nome, conforme o que a pessoa escolheu
  const o = g === 'menina' ? 'a ' : g === 'menino' ? 'o ' : '';
  const login = initialMode === 'entrar';
  return (
    <div className="ag" role="dialog" aria-modal="true" aria-labelledby="ag-title">
      <div className="ag-inner">
        {onBack && (
          <button className="ag-back" onClick={onBack} aria-label="Voltar">
            <ChevronLeft size={22} />
          </button>
        )}
        <div className="ag-hello">
          <span className="min-w-0">
            <h1 id="ag-title" className="set-hello-t block">{login ? 'Que bom te ver de novo!' : 'Crie sua conta'}</h1>
            <span className="set-hello-s block">
              {login ? `Entre para trazer ${o}${pet} de volta` : `É grátis e guarda ${o}${pet} na nuvem`}
            </span>
          </span>
        </div>
        <div className="ag-card">
          <AuthForm gate name={name} ageGroup={ageGroup} initialMode={initialMode} onDone={onDone} onOffline={() => setOffline(true)} />
        </div>
        {offline && onSkip && (
          <button className="ag-skip" onClick={onSkip}>
            Continuar sem conta por agora
          </button>
        )}
      </div>
    </div>
  );
}
