// Quizzes de autoconhecimento do Bem-estar. Não são testes clínicos e não dão diagnóstico: são um jeito de
// olhar para si com mais clareza. Cada resposta soma ponto para um perfil; o resultado tem título, explicação
// e um passo pequeno para hoje. Linguagem neutra (sem "cansado/cansada"), adulta e sem promessa de cura.
import type { Trick } from '../components/LivePet';

export interface QuizResult {
  title: string;
  text: string;
  tip: string;
}
export interface QuizDef {
  id: string;
  title: string;
  emoji: string;
  color: string;
  intro: string;
  pose: Trick;
  questions: { q: string; a: [string, string][] }[];
  results: Record<string, QuizResult>;
}

export const QUIZZES: QuizDef[] = [
  {
    id: 'autocritica',
    title: 'Como você fala consigo?',
    emoji: '💬',
    color: '#E6DCFF',
    intro: 'A voz dentro da cabeça pesa mais do que parece. Responda pensando nas últimas semanas.',
    pose: 'curioso',
    questions: [
      { q: 'Você erra algo no trabalho. O primeiro pensamento é…', a: [['"Como eu sou burra/burro"', 'dura'], ['"Preciso compensar isso agora"', 'exigente'], ['"Ok, acontece. O que eu faço agora?"', 'gentil'], ['"Nem quero pensar nisso"', 'evita']] },
      { q: 'Quando alguém te elogia, você…', a: [['Acha que a pessoa está só sendo educada', 'dura'], ['Pensa no que ainda falta melhorar', 'exigente'], ['Agradece e aceita', 'gentil'], ['Muda de assunto rápido', 'evita']] },
      { q: 'Num dia sem energia, você se trata como…', a: [['Alguém preguiçoso', 'dura'], ['Alguém que precisa se esforçar mais', 'exigente'], ['Alguém que precisa de pausa', 'gentil'], ['Finge que está tudo normal', 'evita']] },
      { q: 'Se uma amiga falasse de si como você fala de você…', a: [['Eu ficaria triste por ela', 'dura'], ['Eu diria que ela é exigente demais', 'exigente'], ['Seria parecido com o que eu falo', 'gentil'], ['Nunca pensei nisso', 'evita']] },
      { q: 'Uma frase que aparece muito na sua cabeça:', a: [['"Eu sempre estrago tudo"', 'dura'], ['"Ainda não está bom"', 'exigente'], ['"Fiz o que deu hoje"', 'gentil'], ['"Depois eu vejo"', 'evita']] },
    ],
    results: {
      dura: { title: 'Sua voz interna anda dura', text: 'Você fala consigo de um jeito que não falaria com ninguém. Isso não é falta de caráter: é um hábito aprendido, e hábitos podem mudar aos poucos.', tip: 'Quando surgir uma crítica hoje, reescreva a frase como diria para uma amiga querida.' },
      exigente: { title: 'Exigência no volume máximo', text: 'Você se cobra muito e raramente comemora. A exigência te trouxe longe, mas cansa quando nunca desliga.', tip: 'Antes de dormir, anote uma coisa que você fez bem hoje, sem "mas".' },
      gentil: { title: 'Você já se trata com cuidado', text: 'Você consegue errar sem se destruir por isso. Essa gentileza é uma base forte nos dias difíceis.', tip: 'Proteja esse jeito: perceba hoje quem ou o que te faz duvidar dele.' },
      evita: { title: 'Você prefere não olhar', text: 'Desviar do assunto dá alívio na hora, mas o que fica guardado costuma voltar mais pesado.', tip: 'Escreva no Diário uma frase sobre como você está, só uma. Sem precisar resolver nada.' },
    },
  },
  {
    id: 'descanso',
    title: 'Qual é o seu jeito de descansar?',
    emoji: '🧩',
    color: '#FFE39A',
    intro: 'Descansar não é igual para todo mundo. Descubra o que recarrega você de verdade.',
    pose: 'travesseiro',
    questions: [
      { q: 'Num sábado livre, você prefere…', a: [['Ficar em casa, em silêncio', 'calma'], ['Encontrar pessoas queridas', 'social'], ['Fazer algo com as mãos', 'criativo'], ['Sair, caminhar, se mexer', 'movimento']] },
      { q: 'Depois de um dia pesado, o que mais ajuda?', a: [['Silêncio e um banho quente', 'calma'], ['Desabafar com alguém', 'social'], ['Cozinhar, desenhar ou tocar algo', 'criativo'], ['Uma caminhada sem pressa', 'movimento']] },
      { q: 'Qual lugar te acalma na hora?', a: [['Minha cama com coberta', 'calma'], ['Uma mesa com gente querida', 'social'], ['Um canto só meu, com minhas coisas', 'criativo'], ['Qualquer lugar ao ar livre', 'movimento']] },
      { q: 'Férias ideais seriam…', a: [['Um chalé longe de tudo', 'calma'], ['Viagem com amigas e amigos', 'social'], ['Uma oficina de algo novo', 'criativo'], ['Trilhas e lugares novos', 'movimento']] },
      { q: 'Quando a bateria acaba, você sente falta de…', a: [['Paz', 'calma'], ['Companhia', 'social'], ['Inspiração', 'criativo'], ['Ar fresco', 'movimento']] },
    ],
    results: {
      calma: { title: 'Você recarrega no silêncio', text: 'Momentos quietos são o seu combustível. Barulho, notificações e agenda cheia gastam sua energia mais rápido do que você imagina.', tip: 'Hoje, separe 15 minutos sem tela: só você, um chá, uma música baixa ou a janela.' },
      social: { title: 'Você recarrega com gente', text: 'Uma conversa boa vale como descanso para você. Passar muito tempo sem ninguém por perto deixa o dia mais pesado.', tip: 'Mande mensagem para alguém que te faz rir e combine um encontro, nem que seja por chamada.' },
      criativo: { title: 'Você recarrega criando', text: 'Quando as mãos estão ocupadas, a cabeça descansa. Criar algo, mesmo pequeno, tira o peso dos pensamentos.', tip: 'Faça algo com as mãos hoje: um desenho rápido, uma receita simples, uma planta nova.' },
      movimento: { title: 'Você recarrega se mexendo', text: 'Seu corpo pede movimento para a mente desligar. Passar o dia parada no mesmo lugar costuma cansar mais, não menos.', tip: 'Uma caminhada de 10 minutos depois do almoço já faz diferença.' },
    },
  },
  {
    id: 'energia',
    title: 'O que mais rouba sua energia?',
    emoji: '💭',
    color: '#CFE8FF',
    intro: 'Às vezes o cansaço chega sem explicação. Vamos procurar de onde ele vem.',
    pose: 'curioso',
    questions: [
      { q: 'O que mais te desgasta numa semana comum?', a: [['Dormir pouco ou mal', 'sono'], ['Passar horas no celular', 'tela'], ['Pular refeições', 'comida'], ['Me cobrar demais', 'cobranca']] },
      { q: 'Quando você acorda sem energia, normalmente…', a: [['Fui dormir tarde', 'sono'], ['Fiquei rolando o feed antes de dormir', 'tela'], ['Jantei mal ou nem jantei', 'comida'], ['Dormi pensando no que não fiz', 'cobranca']] },
      { q: 'No meio da tarde, você costuma…', a: [['Bocejar sem parar', 'sono'], ['Abrir o celular sem perceber', 'tela'], ['Sentir fome ou dor de cabeça', 'comida'], ['Sentir que está tudo atrasado', 'cobranca']] },
      { q: 'O que você mais gostaria de mudar?', a: [['Ter um horário para dormir', 'sono'], ['Usar menos o celular', 'tela'], ['Comer com mais calma', 'comida'], ['Ser mais gentil comigo', 'cobranca']] },
      { q: 'Uma frase que parece com você:', a: [['"Só mais cinco minutos…"', 'sono'], ['"Vou só dar uma olhada"', 'tela'], ['"Depois eu como"', 'comida'], ['"Ainda não está bom"', 'cobranca']] },
    ],
    results: {
      sono: { title: 'O seu ponto-chave é o sono', text: 'Dormir pouco ou em horários bagunçados pesa em tudo: humor, foco e paciência. Pequenos ajustes à noite mudam o dia seguinte.', tip: 'Experimente a rotina "Para dormir" do Bem-estar hoje à noite.' },
      tela: { title: 'As telas estão pesando', text: 'O celular rouba atenção aos poucos, e no fim do dia parece que a energia evaporou. Não precisa largar, só criar pausas.', tip: 'Coloque a missão "pausa longe da tela" na sua lista de hoje.' },
      comida: { title: 'Pausas para comer fazem falta', text: 'Pular refeições ou comer correndo derruba a energia e o humor. Parar alguns minutos para comer também é se cuidar.', tip: 'Hoje, faça pelo menos uma refeição com calma e sem tela.' },
      cobranca: { title: 'A cobrança pesa mais que a tarefa', text: 'Você é exigente consigo, e isso cansa. Lembrar do que já fez é tão importante quanto planejar o que falta.', tip: 'Escreva três coisas que você fez hoje, mesmo as pequenas. Pequeno ainda é progresso.' },
    },
  },
  {
    id: 'limites',
    title: 'Você consegue dizer não?',
    emoji: '🛑',
    color: '#FFD9C7',
    intro: 'Colocar limites protege a sua energia. Veja como você costuma reagir aos pedidos dos outros.',
    pose: 'curioso',
    questions: [
      { q: 'Te pedem um favor num dia já lotado. Você…', a: [['Aceita e dá um jeito', 'cede'], ['Aceita, mas fica com raiva depois', 'engole'], ['Explica que hoje não dá', 'firme'], ['Some e responde dias depois', 'foge']] },
      { q: 'Depois de dizer "não", você sente…', a: [['Culpa por horas', 'cede'], ['Que precisa se justificar muito', 'engole'], ['Alívio', 'firme'], ['Vontade de evitar a pessoa', 'foge']] },
      { q: 'Alguém passa do ponto numa brincadeira. Você…', a: [['Ri junto para não criar clima', 'cede'], ['Fica remoendo em casa', 'engole'], ['Fala que não gostou', 'firme'], ['Se afasta sem explicar', 'foge']] },
      { q: 'No trabalho, quando chega tarefa extra…', a: [['Pego tudo, alguém precisa fazer', 'cede'], ['Pego, mas reclamo por dentro', 'engole'], ['Negocio o prazo ou o que sai da lista', 'firme'], ['Deixo para depois e torço para esquecerem', 'foge']] },
      { q: 'Qual frase mais parece você?', a: [['"Eu não quero decepcionar ninguém"', 'cede'], ['"Eu sempre fico com a pior parte"', 'engole'], ['"Meu tempo também importa"', 'firme'], ['"Prefiro não ter essa conversa"', 'foge']] },
    ],
    results: {
      cede: { title: 'Você diz sim para tudo', text: 'Agradar é o seu jeito de manter a paz, mas o preço costuma ser o seu descanso. Dizer não para os outros às vezes é dizer sim para você.', tip: 'Treine um "deixa eu ver e te falo" antes de aceitar o próximo pedido.' },
      engole: { title: 'Você aceita e guarda', text: 'Você cede por fora e se frustra por dentro. Esse acúmulo vira cansaço e mágoa com o tempo.', tip: 'Escolha um pedido pequeno desta semana e responda com sinceridade, com calma.' },
      firme: { title: 'Você protege o seu limite', text: 'Você consegue dizer não sem deixar de ser gentil. Isso cuida das suas relações e da sua energia.', tip: 'Repare hoje onde você ainda abre exceções demais, e se elas valem a pena.' },
      foge: { title: 'Você se afasta para não negar', text: 'Evitar a conversa parece mais fácil, mas deixa tudo em aberto e a ansiedade cresce enquanto isso.', tip: 'Responda uma mensagem que está parada, mesmo que seja para dizer "agora não consigo".' },
    },
  },
  {
    id: 'carinho',
    title: 'Como você se sente cuidada?',
    emoji: '💗',
    color: '#FFD6E2',
    intro: 'Cada pessoa sente afeto de um jeito. Conhecer o seu ajuda a pedir o que você precisa.',
    pose: 'coracao',
    questions: [
      { q: 'Você se sente mais querida/querido quando alguém…', a: [['Diz o quanto gosta de você', 'palavras'], ['Passa um tempo só com você', 'tempo'], ['Faz algo para te ajudar', 'gestos'], ['Te dá um abraço apertado', 'abraco']] },
      { q: 'O que mais te magoaria?', a: [['Uma crítica dura', 'palavras'], ['A pessoa nunca ter tempo', 'tempo'], ['Ninguém ajudar quando você precisa', 'gestos'], ['Frieza, sem contato nenhum', 'abraco']] },
      { q: 'Para mostrar afeto, você costuma…', a: [['Mandar mensagens bonitas', 'palavras'], ['Chamar para fazer algo junto', 'tempo'], ['Resolver um problema da pessoa', 'gestos'], ['Abraçar e ficar perto', 'abraco']] },
      { q: 'Um presente que tocaria você:', a: [['Uma carta escrita à mão', 'palavras'], ['Um dia inteiro juntos', 'tempo'], ['Alguém cuidar de uma tarefa chata por você', 'gestos'], ['Um cafuné demorado', 'abraco']] },
      { q: 'Num dia triste, o que mais ajuda?', a: [['Ouvir "vai passar, estou aqui"', 'palavras'], ['Alguém ficar do seu lado', 'tempo'], ['Alguém trazer um chá', 'gestos'], ['Um colo', 'abraco']] },
    ],
    results: {
      palavras: { title: 'Palavras que acolhem', text: 'Elogios sinceros e frases gentis te sustentam. Por isso críticas duras também doem mais em você.', tip: 'Diga a alguém o que você admira nela. E diga uma coisa bonita para você também.' },
      tempo: { title: 'Tempo de qualidade', text: 'Para você, afeto é presença: estar junto, com atenção de verdade, sem celular no meio.', tip: 'Marque 20 minutos sem tela com alguém querido esta semana.' },
      gestos: { title: 'Gestos que cuidam', text: 'Você sente afeto quando alguém faz algo por você, e mostra amor ajudando. Só lembre de aceitar ajuda também.', tip: 'Quando oferecerem ajuda hoje, diga "sim, obrigada(o)" em vez de "não precisa".' },
      abraco: { title: 'Presença e toque', text: 'Contato e proximidade te acalmam. Um abraço longo pode mudar o seu dia.', tip: 'Peça um abraço a alguém de confiança. Se estiver só, um banho quente e uma coberta também acalmam o corpo.' },
    },
  },
  {
    id: 'estresse',
    title: 'Como você reage ao estresse?',
    emoji: '🌪️',
    color: '#E6DCFF',
    intro: 'Todo mundo tem um jeito automático de reagir quando aperta. Conhecer o seu ajuda a se cuidar melhor.',
    pose: 'curioso',
    questions: [
      { q: 'Um prazo apertado aparece. Você…', a: [['Acelera e tenta fazer tudo de uma vez', 'acelera'], ['Trava e não sabe por onde começar', 'trava'], ['Liga para alguém para desabafar', 'fala'], ['Arruma outra coisa para fazer', 'foge']] },
      { q: 'Seu corpo, quando o estresse aperta:', a: [['Fica agitado, sem parar', 'acelera'], ['Fica pesado, sem energia', 'trava'], ['Dá vontade de chorar', 'fala'], ['Pede distração: série, redes, jogo', 'foge']] },
      { q: 'Uma discussão acontece. Você…', a: [['Quer resolver na hora', 'acelera'], ['Fica em silêncio', 'trava'], ['Precisa conversar sobre isso', 'fala'], ['Evita o assunto', 'foge']] },
      { q: 'O que te ajuda a voltar ao eixo?', a: [['Riscar coisas da lista', 'acelera'], ['Dormir e recomeçar', 'trava'], ['Ser ouvida/ouvido', 'fala'], ['Me distrair um pouco', 'foge']] },
      { q: 'Quem te conhece diria que você…', a: [['Resolve tudo correndo', 'acelera'], ['Some quando está mal', 'trava'], ['Fala o que sente', 'fala'], ['Muda de assunto', 'foge']] },
    ],
    results: {
      acelera: { title: 'Você acelera', text: 'Seu jeito é agir rápido. Isso resolve muita coisa, mas pode esgotar você e fazer esquecer de respirar.', tip: 'Antes da próxima tarefa, faça 1 minuto de respiração no Bem-estar. Devagar também chega.' },
      trava: { title: 'Você congela', text: 'Quando aperta, você trava. Não é preguiça: é o corpo pedindo pausa. O segredo é começar bem pequeno.', tip: 'Escolha a menor parte possível da tarefa e faça só ela. Uma de cada vez.' },
      fala: { title: 'Você precisa falar', text: 'Colocar para fora ajuda a organizar a cabeça. Guardar tudo te faz mal.', tip: 'Escreva no Diário o que está apertando, ou chame alguém de confiança.' },
      foge: { title: 'Você se distrai', text: 'Distrair dá um alívio rápido, mas o problema volta. Tudo bem pausar, desde que você volte depois.', tip: 'Use o Foco: um bloco curto na tarefa, depois uma pausa de verdade.' },
    },
  },
  {
    id: 'relogio',
    title: 'Qual é o seu ritmo do dia?',
    emoji: '🌙',
    color: '#DFF5D2',
    intro: 'Seu corpo tem horários em que rende mais. Descubra os seus e organize o dia a seu favor.',
    pose: 'travesseiro',
    questions: [
      { q: 'Sem despertador, você acordaria…', a: [['Bem cedo, com energia', 'cotovia'], ['Lá pelas nove ou dez', 'beija-flor'], ['Perto do almoço', 'coruja'], ['Depende muito do dia', 'gato']] },
      { q: 'Sua cabeça funciona melhor…', a: [['De manhã', 'cotovia'], ['No meio do dia', 'beija-flor'], ['À noite', 'coruja'], ['Em blocos curtos, com pausas', 'gato']] },
      { q: 'Um cochilo à tarde é…', a: [['Desnecessário', 'cotovia'], ['Às vezes bom', 'beija-flor'], ['Impossível, à tarde eu ainda estou ligando', 'coruja'], ['Sagrado', 'gato']] },
      { q: 'Um compromisso que acaba tarde:', a: [['Durmo no sofá', 'cotovia'], ['Fico até a metade', 'beija-flor'], ['Saio por último', 'coruja'], ['Vou embora quando cansar', 'gato']] },
      { q: 'Seu horário mais criativo:', a: [['Logo cedo, com café', 'cotovia'], ['Depois do almoço', 'beija-flor'], ['Madrugada', 'coruja'], ['Quando a ideia aparece', 'gato']] },
    ],
    results: {
      cotovia: { title: 'Ritmo matinal', text: 'Você rende mais cedo. Deixar o mais difícil para a manhã e desacelerar à noite faz muito bem para você.', tip: 'Amanhã, faça a tarefa mais importante nas primeiras horas do dia.' },
      'beija-flor': { title: 'Ritmo do meio do dia', text: 'Você é flexível e funciona bem no meio do dia. Manter horários parecidos te deixa ainda melhor.', tip: 'Tente dormir e acordar no mesmo horário por três dias seguidos.' },
      coruja: { title: 'Ritmo noturno', text: 'Sua energia sobe à noite. Tudo bem, só cuide para dormir o suficiente e não ficar na tela até tarde.', tip: 'Coloque um lembrete para desligar as telas 30 minutos antes de dormir.' },
      gato: { title: 'Ritmo em ciclos', text: 'Você funciona em ciclos curtos, com pausas. Trabalhar em blocos com descanso combina muito com você.', tip: 'Use o Foco no plano Clássico: 25 minutos com pausa de 5.' },
    },
  },
  {
    id: 'autocuidado',
    title: 'Qual autocuidado combina com você?',
    emoji: '🌻',
    color: '#FFE8C7',
    intro: 'Autocuidado não é só banho de espuma. Vamos achar o tipo que faz sentido para você.',
    pose: 'acenar',
    questions: [
      { q: 'Quando quer se cuidar, você pensa primeiro em…', a: [['Dormir bem e comer direito', 'corpo'], ['Organizar a cabeça', 'mente'], ['Ver pessoas queridas', 'social'], ['Fazer algo que me dá prazer', 'alegria']] },
      { q: 'Um domingo ideal tem…', a: [['Alongamento e comida gostosa', 'corpo'], ['Diário e chá', 'mente'], ['Almoço com a família ou amigos', 'social'], ['Filme, música alta ou dança', 'alegria']] },
      { q: 'O que você mais deixa de lado?', a: [['Beber água e se mexer', 'corpo'], ['Pensar no que sente', 'mente'], ['Responder as pessoas', 'social'], ['Fazer coisas só por diversão', 'alegria']] },
      { q: 'Qual frase te descreve?', a: [['"Meu corpo é minha casa"', 'corpo'], ['"Preciso entender o que sinto"', 'mente'], ['"Ninguém é feliz sozinho"', 'social'], ['"A vida é curta para ser só obrigação"', 'alegria']] },
      { q: 'Um mimo para hoje seria…', a: [['Um banho demorado', 'corpo'], ['10 minutos de meditação', 'mente'], ['Uma ligação boa', 'social'], ['Dançar uma música inteira', 'alegria']] },
    ],
    results: {
      corpo: { title: 'Autocuidado do corpo', text: 'Você se sente bem quando o corpo está bem: sono, água e movimento são a sua base.', tip: 'Beba um copo de água agora e faça um alongamento de 2 minutos.' },
      mente: { title: 'Autocuidado da mente', text: 'Entender o que sente te traz paz. Escrever, meditar e organizar os pensamentos são seus melhores aliados.', tip: 'Escreva no Diário uma frase sobre como você está agora.' },
      social: { title: 'Autocuidado com gente', text: 'Para você, cuidar de si passa por estar perto de quem gosta. Isolamento pesa mais em você.', tip: 'Chame alguém para cuidar dos Lumbis juntos na Turma, ou só para conversar.' },
      alegria: { title: 'Autocuidado com leveza', text: 'Prazer também é cuidado. Você precisa de momentos leves para equilibrar a rotina.', tip: 'Coloque sua música favorita e dance uma música inteira.' },
    },
  },
  {
    id: 'foco',
    title: 'O que te ajuda a focar?',
    emoji: '🎯',
    color: '#FFD9C7',
    intro: 'Cada cabeça foca de um jeito. Descubra o ambiente ideal para a sua.',
    pose: 'estrela',
    questions: [
      { q: 'Para estudar ou trabalhar, você prefere…', a: [['Silêncio total', 'silencio'], ['Uma música de fundo', 'musica'], ['Um prazo chegando', 'prazo'], ['Alguém por perto fazendo o mesmo', 'companhia']] },
      { q: 'O que mais te distrai?', a: [['Barulho de conversa', 'silencio'], ['Silêncio demais', 'musica'], ['Ter tempo sobrando', 'prazo'], ['Trabalhar sem ninguém por perto', 'companhia']] },
      { q: 'Uma tarefa difícil fica mais fácil quando…', a: [['Fecho a porta', 'silencio'], ['Coloco fone', 'musica'], ['Tenho uma data marcada', 'prazo'], ['Faço com outra pessoa', 'companhia']] },
      { q: 'Seu lugar favorito para render:', a: [['Biblioteca', 'silencio'], ['Café com som ambiente', 'musica'], ['Qualquer lugar na véspera', 'prazo'], ['Mesa com colegas', 'companhia']] },
      { q: 'Ao terminar algo difícil, você sente…', a: [['Paz', 'silencio'], ['Ritmo', 'musica'], ['Alívio', 'prazo'], ['Vontade de comemorar com alguém', 'companhia']] },
    ],
    results: {
      silencio: { title: 'Você foca no silêncio', text: 'Ruídos tiram você do eixo. Um canto quieto e o celular longe fazem você render o dobro.', tip: 'Deixe o celular em outro cômodo por 25 minutos e veja a diferença.' },
      musica: { title: 'Você foca com trilha sonora', text: 'Um som de fundo organiza sua cabeça. Músicas sem letra costumam funcionar ainda melhor.', tip: 'Monte uma playlist de foco com músicas calmas e sem letra.' },
      prazo: { title: 'Você foca com prazo', text: 'Uma data marcada liga o seu motor. O truque é criar prazos menores antes do prazo final.', tip: 'Divida sua próxima tarefa em partes, com um horário para cada uma.' },
      companhia: { title: 'Você foca com companhia', text: 'Ter alguém por perto te dá ritmo e compromisso. Trabalhar lado a lado é a sua cara.', tip: 'Chame alguém para uma sessão de foco juntos, mesmo por chamada de vídeo.' },
    },
  },
  {
    id: 'motivacao',
    title: 'O que te motiva de verdade?',
    emoji: '🚀',
    color: '#CFF0F0',
    intro: 'Saber o que te move ajuda a escolher metas que fazem sentido para você, e não para os outros.',
    pose: 'comemora',
    questions: [
      { q: 'O que te faz levantar com vontade?', a: [['Uma meta para cumprir', 'conquista'], ['Ver pessoas que gosto', 'conexao'], ['Aprender algo novo', 'aprender'], ['Ter o dia livre', 'liberdade']] },
      { q: 'Um elogio que você gosta de ouvir:', a: [['"Você conseguiu!"', 'conquista'], ['"Você é importante para mim"', 'conexao'], ['"Como você sabe disso?"', 'aprender'], ['"Você é muito autêntica/autêntico"', 'liberdade']] },
      { q: 'O que mais te desanima?', a: [['Não ver resultado', 'conquista'], ['Me sentir só', 'conexao'], ['Rotina repetida', 'aprender'], ['Ser controlada/controlado', 'liberdade']] },
      { q: 'Um sonho seu tem mais a ver com…', a: [['Chegar lá', 'conquista'], ['Pessoas', 'conexao'], ['Descobrir coisas', 'aprender'], ['Fazer do meu jeito', 'liberdade']] },
      { q: 'Uma recompensa perfeita:', a: [['Ver a meta concluída', 'conquista'], ['Um jantar com amigos', 'conexao'], ['Um curso novo', 'aprender'], ['Uma viagem sem roteiro', 'liberdade']] },
    ],
    results: {
      conquista: { title: 'Você se move por progresso', text: 'Ver avanço te dá energia. Metas pequenas e visíveis funcionam melhor que metas enormes.', tip: 'Defina uma meta pequena para hoje e marque assim que terminar.' },
      conexao: { title: 'Você se move por pessoas', text: 'Fazer junto, ou por alguém, dá sentido ao que você faz.', tip: 'Convide alguém para uma missão da Turma com você.' },
      aprender: { title: 'Você se move por curiosidade', text: 'Novidade te acende. A rotina pesa quando não tem nada novo nela.', tip: 'Aprenda uma coisa nova hoje: uma palavra, uma receita, um fato curioso.' },
      liberdade: { title: 'Você se move por autonomia', text: 'Você rende quando faz do seu jeito. Escolher como fazer é tão importante quanto o quê.', tip: 'Escolha a ordem das suas tarefas de hoje do jeito que preferir.' },
    },
  },
  {
    id: 'sentimentos',
    title: 'Como você lida com o que sente?',
    emoji: '🫧',
    color: '#E3E8FF',
    intro: 'Sentir é humano. O jeito de lidar com isso muda de pessoa para pessoa.',
    pose: 'coracao',
    questions: [
      { q: 'Quando algo te chateia, você…', a: [['Guarda para si', 'guarda'], ['Conta para alguém', 'fala'], ['Escreve ou desenha', 'escreve'], ['Faz algo para gastar energia', 'movimento']] },
      { q: 'Chorar, para você, é…', a: [['Difícil, quase nunca', 'guarda'], ['Normal, perto de quem confio', 'fala'], ['Algo que faço a sós, com música', 'escreve'], ['Raro, prefiro me mexer', 'movimento']] },
      { q: 'Quando está feliz, você…', a: [['Curte em silêncio', 'guarda'], ['Conta para todo mundo', 'fala'], ['Registra o momento', 'escreve'], ['Dança, corre, se mexe', 'movimento']] },
      { q: 'Uma emoção forte, para você, parece…', a: [['Uma panela de pressão', 'guarda'], ['Algo que precisa ser ouvido', 'fala'], ['Uma história para contar', 'escreve'], ['Energia no corpo', 'movimento']] },
      { q: 'O que te acalma mais rápido?', a: [['Tempo a sós', 'guarda'], ['Um abraço e uma conversa', 'fala'], ['Papel e caneta', 'escreve'], ['Respirar e andar', 'movimento']] },
    ],
    results: {
      guarda: { title: 'Você guarda para dentro', text: 'Você é discreta(o) com o que sente. Isso protege, mas guardar demais pesa. Pequenas saídas ajudam.', tip: 'Faça o check-in de humor hoje: só escolher como está já é colocar um pouco para fora.' },
      fala: { title: 'Você coloca para fora falando', text: 'Conversar organiza seus sentimentos. Ter pessoas de confiança por perto é essencial para você.', tip: 'Conte a alguém uma coisa boa e uma difícil do seu dia.' },
      escreve: { title: 'Você entende escrevendo', text: 'Escrever ou criar transforma o que você sente em algo que dá para olhar com calma.', tip: 'Abra o Diário e escreva sem pensar muito por 3 minutos.' },
      movimento: { title: 'Você sente com o corpo', text: 'Emoções viram energia no seu corpo. Movimentar ajuda a soltar o que ficou preso.', tip: 'Faça a respiração 4-7-8 e depois uma caminhada curta.' },
    },
  },
  {
    id: 'amigo',
    title: 'Qual é o seu papel nas amizades?',
    emoji: '🤝',
    color: '#FFE1F0',
    intro: 'Cada pessoa cuida dos outros de um jeito. Qual é o seu?',
    pose: 'acenar',
    questions: [
      { q: 'Alguém próximo está mal. Você…', a: [['Ajuda a pensar numa saída', 'conselheiro'], ['Tenta trazer leveza', 'animado'], ['Fica do lado, sem pressa', 'leal'], ['Aparece com comida e cobertor', 'cuidador']] },
      { q: 'No seu grupo, você é quem…', a: [['Todo mundo pede opinião', 'conselheiro'], ['Organiza os encontros', 'animado'], ['Guarda os segredos', 'leal'], ['Lembra dos aniversários', 'cuidador']] },
      { q: 'Uma mensagem típica sua:', a: [['"Já pensou por esse lado?"', 'conselheiro'], ['"Vamos sair hoje?"', 'animado'], ['"Estou aqui para o que precisar"', 'leal'], ['"Você comeu? Dormiu bem?"', 'cuidador']] },
      { q: 'As pessoas te descrevem como…', a: [['Sensata', 'conselheiro'], ['Divertida', 'animado'], ['Confiável', 'leal'], ['Atenciosa', 'cuidador']] },
      { q: 'O que você mais valoriza numa amizade?', a: [['Sinceridade', 'conselheiro'], ['Leveza', 'animado'], ['Lealdade', 'leal'], ['Cuidado', 'cuidador']] },
    ],
    results: {
      conselheiro: { title: 'A voz da clareza', text: 'Você ajuda as pessoas a enxergar as coisas com calma. Lembre que às vezes a pessoa só quer ser ouvida.', tip: 'Na próxima conversa, pergunte: "você quer conselho ou só desabafar?".' },
      animado: { title: 'A pessoa que traz leveza', text: 'Você traz riso e movimento para o grupo. Só não precisa estar bem o tempo todo para ser querida(o).', tip: 'Chame alguém que anda sumido para algo leve, e conte como você está de verdade.' },
      leal: { title: 'O porto seguro', text: 'As pessoas sabem que podem contar com você. Deixe que contem com elas para cuidar de você também.', tip: 'Aceitar ajuda também é amizade. Peça uma coisa pequena hoje.' },
      cuidador: { title: 'Quem cuida de todo mundo', text: 'Você cuida dos detalhes de todos. Não esqueça de cuidar de você com o mesmo carinho.', tip: 'Faça por você hoje uma coisa que faria por alguém que ama.' },
    },
  },
  {
    id: 'lugar',
    title: 'Qual lugar é a sua paz?',
    emoji: '🏝️',
    color: '#D4F1FF',
    intro: 'Feche os olhos e imagine um lugar calmo. Vamos descobrir qual combina com você.',
    pose: 'curioso',
    questions: [
      { q: 'Um som que te acalma:', a: [['Ondas do mar', 'praia'], ['Vento nas árvores', 'montanha'], ['Chuva na janela', 'casa'], ['Movimento de um café', 'cidade']] },
      { q: 'Um cheiro bom:', a: [['Maresia', 'praia'], ['Terra molhada', 'montanha'], ['Bolo saindo do forno', 'casa'], ['Café passado na hora', 'cidade']] },
      { q: 'Uma cor que te acalma:', a: [['Azul-turquesa', 'praia'], ['Verde-musgo', 'montanha'], ['Bege e marrom', 'casa'], ['Amarelo das luzes à noite', 'cidade']] },
      { q: 'Um programa perfeito:', a: [['Ver o pôr do sol na areia', 'praia'], ['Trilha com cachoeira', 'montanha'], ['Filme com coberta', 'casa'], ['Passear numa feira de rua', 'cidade']] },
      { q: 'Você fica em paz quando…', a: [['Tem horizonte', 'praia'], ['Está longe de tudo', 'montanha'], ['Está no seu canto', 'casa'], ['Tem vida ao redor', 'cidade']] },
    ],
    results: {
      praia: { title: 'A praia', text: 'Horizonte, sol e água acalmam você. Quando a cabeça aperta, você precisa de espaço e ar.', tip: 'Faça a meditação com sons de água no Bem-estar e imagine o mar.' },
      montanha: { title: 'A montanha', text: 'Natureza e silêncio são o seu refúgio. Um pouco de verde já muda o seu humor.', tip: 'Passe 10 minutos perto de plantas ou de uma janela com céu.' },
      casa: { title: 'O aconchego de casa', text: 'Seu lugar de paz é o seu canto. Coberta, chá e chuva lá fora: perfeito.', tip: 'Arrume um canto confortável para você hoje, nem que seja só a cama.' },
      cidade: { title: 'A cidade viva', text: 'Você se sente bem com movimento ao redor. Silêncio demais te deixa inquieta(o).', tip: 'Saia para um café ou uma volta num lugar movimentado e tranquilo.' },
    },
  },
  {
    id: 'superpoder',
    title: 'Qual é a sua força escondida?',
    emoji: '⭐',
    color: '#FFF1B8',
    intro: 'Todo mundo tem uma força que nem sempre enxerga. Vamos encontrar a sua.',
    pose: 'estrela',
    questions: [
      { q: 'Quando alguém chega triste, você…', a: [['Percebe na hora', 'empatia'], ['Ajuda a encarar o problema', 'coragem'], ['Pensa num jeito diferente de ajudar', 'criatividade'], ['Escuta sem pressa', 'paciencia']] },
      { q: 'Num problema difícil, você…', a: [['Pensa em como os outros se sentem', 'empatia'], ['Vai para cima', 'coragem'], ['Acha uma solução diferente', 'criatividade'], ['Espera o momento certo', 'paciencia']] },
      { q: 'Do que você se orgulha?', a: [['De ter ajudado alguém', 'empatia'], ['De ter enfrentado um medo', 'coragem'], ['De ter criado algo', 'criatividade'], ['De ter mantido a calma', 'paciencia']] },
      { q: 'Num dia ruim, o que te segura?', a: [['Pensar em quem eu amo', 'empatia'], ['Lembrar do que já atravessei', 'coragem'], ['Fazer algo diferente da rotina', 'criatividade'], ['Saber que vai passar', 'paciencia']] },
      { q: 'O mundo precisa de mais…', a: [['Gentileza', 'empatia'], ['Ousadia', 'coragem'], ['Imaginação', 'criatividade'], ['Calma', 'paciencia']] },
    ],
    results: {
      empatia: { title: 'Empatia', text: 'Você sente o que os outros sentem. É uma força bonita, só cuide para não carregar o peso de todo mundo.', tip: 'Faça uma gentileza para alguém hoje, e outra para você.' },
      coragem: { title: 'Coragem', text: 'Você encara o que muita gente evita. Coragem não é não ter medo: é seguir mesmo com ele.', tip: 'Faça hoje uma coisa pequena que você vem adiando.' },
      criatividade: { title: 'Criatividade', text: 'Você enxerga caminhos que ninguém viu. Suas ideias abrem portas.', tip: 'Anote três ideias no Diário, sem julgar nenhuma.' },
      paciencia: { title: 'Paciência', text: 'Você sabe esperar, ouvir e respeitar o tempo das coisas. Isso traz paz para quem está perto.', tip: 'Seja paciente com você também: tudo bem ir devagar hoje.' },
    },
  },
  {
    id: 'bateria',
    title: 'Como está a sua bateria hoje?',
    emoji: '🔋',
    color: '#FFE6D5',
    intro: 'Um check-in rápido para entender do que o seu dia precisa. Responda pensando só em hoje.',
    pose: 'curioso',
    questions: [
      { q: 'Hoje você acordou…', a: [['Com disposição', 'cheia'], ['Normal, nem bem nem mal', 'media'], ['Sem vontade de levantar', 'baixa'], ['Com a cabeça acelerada', 'agitada']] },
      { q: 'Se te chamassem para sair agora…', a: [['Eu iria', 'cheia'], ['Depende de quem fosse', 'media'], ['Só quero ficar em casa', 'baixa'], ['Iria, mas não conseguiria relaxar', 'agitada']] },
      { q: 'Seu corpo agora está…', a: [['Leve', 'cheia'], ['Ok', 'media'], ['Pesado', 'baixa'], ['Tenso', 'agitada']] },
      { q: 'O que você mais quer agora?', a: [['Fazer coisas', 'cheia'], ['Um dia sem surpresas', 'media'], ['Descansar sem culpa', 'baixa'], ['Que a cabeça desacelere', 'agitada']] },
      { q: 'Uma palavra para hoje:', a: [['Energia', 'cheia'], ['Rotina', 'media'], ['Cansaço', 'baixa'], ['Ansiedade', 'agitada']] },
    ],
    results: {
      cheia: { title: 'Bateria cheia', text: 'Hoje você tem energia. Bom dia para adiantar algo importante, sem esquecer de deixar um pouco para depois.', tip: 'Escolha a missão que você vem adiando e faça agora, enquanto a energia está alta.' },
      media: { title: 'Bateria no meio', text: 'Um dia comum, e tudo bem. Constância vale mais que dias perfeitos.', tip: 'Faça as suas missões principais e termine o dia com 5 minutos só seus.' },
      baixa: { title: 'Bateria baixa', text: 'Hoje o corpo pede menos. Diminuir o ritmo não é fracasso: é cuidado. Se esse peso estiver durando muitos dias, vale conversar com alguém de confiança ou um profissional.', tip: 'Escolha só uma missão para hoje e deixe o resto para amanhã. Se precisar conversar agora, o CVV atende no 188.' },
      agitada: { title: 'Bateria acelerada', text: 'A energia está alta, mas inquieta. O corpo precisa de ajuda para baixar o volume.', tip: 'Faça a respiração guiada do Bem-estar por 2 minutos antes da próxima tarefa.' },
    },
  },
];

// Quizzes para responder escrevendo, na hora: não têm resposta certa. O Lumbi lê e reage a cada resposta
// (lib/chat.ts) e, no fim, mostra tudo o que você escreveu, com a opção de guardar no diário.
export interface WriteQuizDef {
  id: string;
  title: string;
  emoji: string;
  color: string;
  intro: string;
  questions: { q: string; placeholder: string; fact?: import('../lib/chat').FactKey }[];
  outro: string;
}

export const WRITE_QUIZZES: WriteQuizDef[] = [
  {
    id: 'conhecer',
    title: 'Sobre você',
    emoji: '🐶',
    color: '#FFD6E4',
    intro: 'Algumas perguntas para o Lumbi te conhecer melhor. Responda com as suas palavras.',
    questions: [
      { q: 'Qual é a sua comida favorita?', placeholder: 'Minha comida favorita é…', fact: 'comida' },
      { q: 'Uma música que sempre melhora o seu dia?', placeholder: 'Uma música ou artista…', fact: 'musica' },
      { q: 'Onde você se sente em paz?', placeholder: 'Um lugar que me acalma…', fact: 'lugar' },
      { q: 'O que você gosta de fazer no tempo livre?', placeholder: 'No meu tempo livre eu…', fact: 'hobby' },
      { q: 'Um sonho que você ainda quer realizar?', placeholder: 'Um dia eu quero…', fact: 'sonho' },
    ],
    outro: 'Agora o Lumbi te conhece um pouco mais, e vai lembrar disso nos próximos dias.',
  },
  {
    id: 'coisas-boas',
    title: 'Três coisas boas de hoje',
    emoji: '🌟',
    color: '#FFF1B8',
    intro: 'Mesmo nos dias difíceis existe algo bom, às vezes bem pequeno. Vamos procurar juntos?',
    questions: [
      { q: 'Uma coisa boa que aconteceu hoje, mesmo pequena:', placeholder: 'Hoje foi bom quando…' },
      { q: 'Alguém a quem você gostaria de agradecer, e por quê?', placeholder: 'Eu agradeço…' },
      { q: 'Algo que você fez hoje e merece reconhecimento:', placeholder: 'Hoje eu consegui…' },
    ],
    outro: 'O seu dia teve coisas boas. Vale guardar para reler num dia mais pesado.',
  },
  {
    id: 'pensamentos',
    title: 'Organizar a cabeça',
    emoji: '🧠',
    color: '#E6DCFF',
    intro: 'Quando os pensamentos se acumulam, escrever ajuda a separar o que é seu de resolver e o que não é.',
    questions: [
      { q: 'O que está ocupando a sua cabeça agora?', placeholder: 'Estou pensando muito em…' },
      { q: 'Disso tudo, o que depende de você?', placeholder: 'O que eu posso fazer é…' },
      { q: 'Qual é o menor passo possível para hoje?', placeholder: 'Um passo pequeno seria…' },
    ],
    outro: 'Colocar no papel já tira um pouco do peso. Um passo de cada vez.',
  },
  {
    id: 'futuro',
    title: 'Carta para daqui a um mês',
    emoji: '💌',
    color: '#E4D8FF',
    intro: 'Escreva uma mensagem para você ler daqui a um mês. Pode ser simples.',
    questions: [
      { q: 'Como você quer estar se sentindo daqui a um mês?', placeholder: 'Daqui a um mês eu quero…' },
      { q: 'Um hábito pequeno que você quer manter:', placeholder: 'Eu quero continuar…' },
      { q: 'Uma mensagem gentil para você ler no futuro:', placeholder: 'Oi, eu do futuro…' },
    ],
    outro: 'Guarde no diário e releia daqui a um mês. Você vai ver o quanto caminhou.',
  },
];
