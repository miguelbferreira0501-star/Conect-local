// Tela de criar conta (obrigatória): aparece no fim do começo, antes do Plus, e para quem já usa o app sem
// conta. A conta guarda o progresso na nuvem (trocar ou perder o celular não apaga o Lumbi), libera os
// amigos e os lembretes e é onde o Plus fica registrado. Só some com a conta criada; se o servidor estiver
// fora do ar, aparece "continuar por agora" para ninguém ficar preso.
import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Hamster } from './Hamster';
import { AuthForm, type AuthResult } from '../screens/Account';
import { useApp } from '../lib/store';
import type { User } from '../lib/account';
import type { PetGender } from '../types';

const NO_OUTFIT = { chapeu: null, oculos: null, roupa: null, acessorio: null };

export function AccountGate({ fur, petName, gender, name, ageGroup, initialMode = 'criar', onDone, onBack, onSkip }: {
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
  const kid = (ageGroup ?? s.profile.ageGroup) === 'ate12';
  const login = initialMode === 'entrar';
  return (
    <div className="ag" role="dialog" aria-modal="true" aria-labelledby="ag-title">
      <div className="ag-inner">
        {onBack && (
          <button className="ag-back" onClick={onBack} aria-label="Voltar">
            <ChevronLeft size={22} />
          </button>
        )}
        <div className="ag-hero">
          <span className="ag-halo" aria-hidden="true" />
          <Hamster fur={fur ?? s.pet.fur} grams={s.pet.grams || 90} phase={0} mood="feliz" outfit={fur ? NO_OUTFIT : s.pet.outfit} size={96} idle={false} label="" />
        </div>
        <h1 id="ag-title" className="ag-title">{login ? 'Que bom te ver de novo!' : `Salve ${o}${pet} na nuvem`}</h1>
        <p className="ag-sub">
          {login ? 'Entre na sua conta para trazer seu Lumbi, seus itens e seus amigos.' : `Crie sua conta grátis. Assim, se trocar ou perder o celular, ${o}${pet} continua com você.`}
        </p>
        {!login && (
          <ul className="ag-perks">
            <li>
              <b>☁️</b> Backup automático
            </li>
            {!kid && (
              <li>
                <b>💛</b> Amigos
              </li>
            )}
            <li>
              <b>🔔</b> Lembretes
            </li>
          </ul>
        )}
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
