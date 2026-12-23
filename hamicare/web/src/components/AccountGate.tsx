// Tela de criar conta (obrigatória): aparece no fim do começo, antes do Plus, e para quem já usa o app sem
// conta. A conta guarda o progresso na nuvem (trocar ou perder o celular não apaga o Lumbi), libera os
// amigos e os lembretes e é onde o Plus fica registrado. Só some com a conta criada; se o servidor estiver
// fora do ar, aparece "continuar por agora" para ninguém ficar preso.
import { useState } from 'react';
import { Bell, ChevronLeft, Cloud, Heart } from 'lucide-react';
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
        <div className="ag-hello">
          <span className="min-w-0">
            <span className="set-hello-t block">{login ? 'Que bom te ver de novo!' : 'Crie sua conta'}</span>
            <span className="set-hello-s block">{login ? 'Entre para trazer seu Lumbi de volta' : 'É grátis e leva 1 minutinho'}</span>
          </span>
        </div>
        <div className="ag-pet">
          <span className="set-pet-ph" aria-hidden="true">
            <Hamster fur={fur ?? s.pet.fur} grams={s.pet.grams || 90} phase={0} mood="feliz" outfit={fur ? NO_OUTFIT : s.pet.outfit} size={92} idle={false} label="" />
          </span>
          <span className="min-w-0 flex-1">
            <h1 id="ag-title" className="ag-pet-t">{login ? `${pet} está te esperando` : `Salve ${o}${pet} na nuvem`}</h1>
            <p className="ag-pet-s">
              {login ? 'Seus itens, sua casa e seus amigos voltam junto.' : `Se trocar ou perder o celular, ${o}${pet} continua com você.`}
            </p>
          </span>
        </div>
        {!login && (
          <div className={`ag-perk ${kid ? '!grid-cols-2' : ''}`}>
            <div>
              <Cloud size={18} aria-hidden="true" />
              <b>Backup automático</b>
            </div>
            {!kid && (
              <div>
                <Heart size={18} aria-hidden="true" />
                <b>Amigos</b>
              </div>
            )}
            <div>
              <Bell size={18} aria-hidden="true" />
              <b>Lembretes</b>
            </div>
          </div>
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
