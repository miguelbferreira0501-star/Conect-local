// Política de privacidade e termos de uso do Lumbi.
// O mesmo texto aparece no app (Ajustes) e no site (/privacidade e /termos),
// que é o endereço pedido pela Google Play e pela App Store.
//
// ANTES DE PUBLICAR: troque os campos entre [colchetes] em LEGAL_INFO pelos seus dados
// e, se puder, peça para um advogado revisar. Este texto é um ponto de partida sério,
// mas não substitui orientação jurídica.

export const LEGAL_INFO = {
  /** Quem responde pelo app: razão social da empresa (ou seu nome completo, se for pessoa física/MEI). */
  controlador: 'Jessika Neusa Borges Gervin',
  /** CNPJ, quando houver empresa (MEI, por exemplo). Não coloque CPF aqui: este texto é público. Vazio = não aparece. */
  documento: '',
  /** Cidade e estado. */
  cidade: 'Guaramirim/SC',
  /** E-mail para dúvidas e pedidos de privacidade. */
  email: 'jessikan.borges01@gmail.com',
  /** Data desta versão (AAAA-MM-DD). */
  atualizado: '2026-12-28',
};

export type LegalId = 'privacidade' | 'termos' | 'reembolso';
/** Um parágrafo (texto) ou uma lista (vários itens). */
export type LegalBlock = string | string[];
export interface LegalSection {
  h: string;
  body: LegalBlock[];
}
export interface LegalDoc {
  id: LegalId;
  title: string;
  /** Resumo em linguagem simples, mostrado no topo. */
  summary: string[];
  sections: LegalSection[];
}

const I = LEGAL_INFO;

export const PRIVACY: LegalDoc = {
  id: 'privacidade',
  title: 'Política de Privacidade',
  summary: [
    'Sem conta, o que você faz no Lumbi fica só no seu aparelho. A única exceção é o bilhete do "Pede por mim", se você mandar um.',
    'Com conta, guardamos um backup privado do seu progresso. Peso, calorias, humor e diário só você vê.',
    'Não vendemos seus dados, não mostramos anúncios e não usamos rastreadores de publicidade no app.',
    'Você pode baixar, corrigir ou apagar seus dados quando quiser, direto no app.',
  ],
  sections: [
    {
      h: '1. Quem cuida dos seus dados',
      body: [
        `O Lumbi é oferecido por ${I.controlador}${I.documento ? `, CNPJ ${I.documento}` : ''}, de ${I.cidade} ("nós"). Somos o controlador dos dados pessoais tratados no app, nos termos da Lei Geral de Proteção de Dados (Lei nº 13.709/2018, "LGPD").`,
        `Canal de privacidade (encarregado): ${I.email}. Respondemos em até 15 dias.`,
      ],
    },
    {
      h: '2. Quais dados usamos',
      body: [
        'Sem conta: o app funciona inteiro no seu aparelho. Seu Lumbi, missões, cardápio, peso, diário e humor ficam guardados apenas no armazenamento local do navegador ou do aparelho. Nós não temos acesso. (Se você mandar um bilhete pelo "Pede por mim", ele passa pelo nosso servidor, como explicado abaixo.)',
        'Com conta, tratamos:',
        [
          'Dados da conta: nome, e-mail, faixa de idade e senha. A senha é guardada de forma embaralhada (hash), e nem nós conseguimos lê-la.',
          'Backup do progresso: tudo o que o app guarda no aparelho, como Lumbi, roupas, casa, missões, lumis, conquistas e configurações.',
          'Dados de saúde, que a LGPD chama de dados sensíveis: peso, medidas, metas de peso, calorias do cardápio e das missões, humor, sono, diário e respostas dos exercícios de bem-estar. Eles ficam apenas no seu backup privado e nunca aparecem para amigos.',
          'Parte social, se você usar: perfil público (nome, código de amigo, aparência do Lumbi, casa, nível, bio, ofensiva e conquistas), amizades, grupos, posts, fotos que você escolher postar, comentários, reações, presentes, bloqueios e denúncias.',
          'Lembretes, se você ligar: o endereço de notificação do aparelho, o horário escolhido, o fuso horário e os tipos de lembrete.',
          'Guardiões do Lumbi, se você participar: quem pede ajuda guarda o pedido e, se quiser, um motivo curto (só a equipe vê, nunca aparece para outras pessoas); quem é Guardião guarda o pedido, o valor, o nome escolhido para o mural (ou anônimo) e o recadinho, que aparecem no mural.',
          'Dados técnicos: um cookie de sessão para manter você conectado, o endereço IP (usado na hora para barrar tentativas em massa de login) e registros técnicos de erros e acesso do servidor.',
          'Mural de ideias, se você usar: as ideias que você manda (só a equipe lê; se uma entrar no mural, aparece sem o seu nome, às vezes com o texto ajustado) e em quais ideias você votou. Quem tem até 12 anos só vota.',
          'E-mails do Lumbi, para maiores de 18: quais e-mails de acompanhamento já mandamos (boas-vindas, dicas e o aviso de quando você some) e se você pediu para parar de recebê-los.',
          'Lista de espera do site, se você entrar: o e-mail que você deixou e para qual aparelho, só para avisar quando o Lumbi chegar nele.',
          '"Meu ciclo", se você usar: as datas da menstruação e os sinais que você marcar ficam só no seu aparelho. Eles não vão para a sua conta, para o nosso servidor, para amigos nem para anúncios. O backup do próprio celular (Google ou Apple), se estiver ligado, pode incluir os dados dos aplicativos. Você apaga tudo em Meu ciclo, nos ajustes.',
          'Bilhetes do Lumbi ("Pede por mim"), se você mandar: o seu nome, o nome de quem vai receber, o nome do seu Lumbi, o tipo de ajuda e a resposta. Quem tiver o link consegue ler o bilhete. Ele não fica ligado à sua conta e não registramos se foi aberto.',
          'Contagem de uso: os dias em que você abriu o app com a conta e, se você chegou por um convite ou divulgação, o código dessa origem. Olhamos isso só em números somados (por exemplo, quantas pessoas voltaram na semana), para saber se o app está ajudando.',
        ],
        'Não coletamos localização, contatos, identificador de publicidade nem o rolo da câmera. Uma foto só sai do aparelho quando você mesmo escolhe postá-la.',
        'Contador de movimentos (só em versões antigas do app; saiu nas novas): a câmera é usada só enquanto você conta os movimentos, e tudo acontece no próprio aparelho. A imagem não é gravada, não é guardada e não é enviada para nós nem para ninguém; o app só guarda quantos movimentos você fez.',
        'Não usamos ferramentas de rastreamento de outras empresas, não gravamos a sua tela, seus toques ou o que você digita, e não carregamos fontes nem scripts de terceiros: até as letras do app vêm do nosso próprio servidor. A única exceção fica fora do app: a página de download dos nossos anúncios (/baixar), explicada no item 10.',
      ],
    },
    {
      h: '3. Para que usamos e com qual base legal',
      body: [
        [
          'Criar e manter sua conta, fazer o backup e recuperar seu progresso: execução do contrato com você (LGPD, art. 7º, V).',
          'Dados de saúde (peso, calorias, humor, diário, sono): seu consentimento específico e destacado (art. 11, I), dado quando você cria a conta e quando escolhe registrar esses dados. Você pode retirar o consentimento quando quiser: é só apagar os registros, desligar o acompanhamento de peso ou excluir a conta.',
          'Amigos e grupos: execução do contrato, para mostrar o que você compartilha com quem você escolheu.',
          'Moderação, segurança e proteção de crianças e adolescentes: legítimo interesse (art. 7º, IX) e proteção da sua segurança e da dos outros usuários.',
          'Lembretes: seu consentimento, dado ao ligar as notificações no app e no aparelho.',
          'E-mails de acompanhamento (boas-vindas, algumas dicas nos primeiros 14 dias e um aviso se você ficar uma semana sem abrir o app): legítimo interesse, para ajudar você a aproveitar o app. Só para maiores de 18, no máximo um por dia, e você para quando quiser em Ajustes ou pelo link do próprio e-mail.',
          'Bilhetes do Lumbi: execução do contrato, para entregar o bilhete que você pediu e trazer a resposta.',
          'Mural de ideias: execução do contrato, para melhorar o app com o que vocês pedem. Lista de espera: seu consentimento, dado ao deixar o e-mail no site (para sair, é só pedir pelo nosso e-mail).',
          'Cumprir obrigações legais e responder a autoridades: art. 7º, II e VI.',
        ],
        'Não usamos seus dados para anúncios, não montamos perfil para publicidade e não vendemos nem alugamos dados para ninguém.',
      ],
    },
    {
      h: '4. Com quem compartilhamos',
      body: [
        'Só com empresas que nos ajudam a fazer o app funcionar (operadores), e apenas o necessário:',
        [
          'Hospedagem do servidor (por exemplo, Render).',
          'Banco de dados (por exemplo, Neon).',
          'Have I Been Pwned, só na hora de criar ou trocar a senha: recebe 5 caracteres de um código embaralhado (não a senha, nem o e-mail) e responde se ela aparece em vazamentos.',
          'Envio de e-mails (por exemplo, Resend ou Brevo): o de troca de senha, os de acompanhamento descritos acima e o aviso da lista de espera. Nunca mandamos propaganda de outras empresas.',
          'Serviço de notificações do seu navegador ou aparelho (Google, Apple ou Mozilla), que recebe só o endereço de notificação e o texto do lembrete.',
          'Lojas de aplicativos e meios de pagamento, se você assinar o Lumbi+. Eles cuidam do pagamento; nós não recebemos os dados do seu cartão.',
          'TikTok, só se você aceitar o aviso da página de download (/baixar): recebe que você visitou essa página e se tocou no botão de baixar, além de dados técnicos do navegador, como o endereço IP. Nada do app, da sua conta, do diário ou do humor é enviado.',
          'Mercado Pago, se você for Guardião do Lumbi: ele processa o Pix ou o cartão e nos avisa só se o pagamento foi aprovado e o valor. Não recebemos os dados do cartão nem da sua conta bancária.',
        ],
        'Também podemos fornecer dados quando a lei exigir ou por ordem de autoridade competente.',
      ],
    },
    {
      h: '5. Dados fora do Brasil',
      body: [
        'Alguns desses serviços guardam dados em servidores fora do Brasil, como nos Estados Unidos. Fazemos essa transferência com garantias de proteção previstas na LGPD (art. 33), como cláusulas contratuais, e escolhemos fornecedores com bons padrões de segurança.',
      ],
    },
    {
      h: '6. Por quanto tempo guardamos',
      body: [
        [
          'Enquanto sua conta existir, guardamos o backup e a parte social.',
          'Ao excluir a conta (Ajustes → Conta e nuvem → Excluir minha conta), apagamos na hora o backup, o perfil, amizades, grupos que você criou, posts, comentários, reações, presentes e lembretes. Cópias de segurança do banco de dados somem automaticamente em até 30 dias.',
          'Os bilhetes do Lumbi são apagados do servidor 7 dias depois de criados.',
          'O link de troca de senha vence em 1 hora e vale uma vez só. O link de confirmação de e-mail vence em 48 horas.',
          'Registros de acesso ao servidor (data, hora e IP) podem ser guardados pelo prazo exigido em lei, de 6 meses (Marco Civil da Internet, Lei nº 12.965/2014, art. 15).',
          'Denúncias e registros de moderação ficam pelo tempo necessário para proteger a comunidade e cumprir a lei.',
        ],
      ],
    },
    {
      h: '7. Crianças e adolescentes',
      body: [
        'O Lumbi foi pensado para ser seguro para todas as idades, seguindo o Estatuto da Criança e do Adolescente, o art. 14 da LGPD e o Estatuto Digital da Criança e do Adolescente (Lei nº 15.211/2025), sempre no melhor interesse da criança e do adolescente.',
        [
          'Menores de 13 anos só criam conta com a autorização de um responsável, e não têm acesso à parte social (amigos e grupos).',
          'Para menores de 18 anos, o app não mostra números de peso nem de calorias e não incentiva dietas: a jornada é de hábitos.',
          'Não há anúncios, nem perfil para publicidade, nem caixas de recompensa aleatórias pagas.',
          'Comentários passam por um filtro de gentileza e qualquer post pode ser denunciado.',
        ],
        `Se você é responsável e quer ver, corrigir ou apagar os dados de uma criança, escreva para ${I.email}.`,
      ],
    },
    {
      h: '8. Seus direitos',
      body: [
        'Pela LGPD (art. 18), você pode, a qualquer momento:',
        [
          'Confirmar se tratamos seus dados e ter acesso a eles.',
          'Corrigir dados incompletos ou errados.',
          'Pedir a anonimização, o bloqueio ou a eliminação de dados desnecessários.',
          'Levar seus dados para outro serviço (portabilidade).',
          'Saber com quem compartilhamos seus dados.',
          'Retirar o consentimento e saber o que acontece se você não der o consentimento.',
          'Pedir a revisão de decisões automáticas, como um comentário barrado pelo filtro de gentileza ou um post escondido por denúncias (art. 20).',
        ],
        `No próprio app você já consegue: ver e editar seus dados, copiar o código de backup com todo o seu progresso (Ajustes → Código de backup) e excluir a conta. Para o resto, escreva para ${I.email}. Você também pode reclamar na Autoridade Nacional de Proteção de Dados (ANPD), pelo site gov.br/anpd.`,
      ],
    },
    {
      h: '9. Como protegemos seus dados',
      body: [
        [
          'Conexão sempre criptografada (HTTPS).',
          'Senhas embaralhadas com bcrypt; o link de troca de senha é guardado embaralhado, vence rápido e derruba as sessões antigas.',
          'Cookie de sessão protegido (httpOnly) e proteção contra requisições forjadas.',
          'Regras de acesso no próprio banco de dados: cada pessoa só lê o que é dela ou o que os amigos compartilharam.',
          'Limite de tentativas de login e de pedidos de troca de senha, e limite geral de pedidos por aparelho para barrar robôs.',
          'Senha forte: recusamos senhas óbvias e senhas que já apareceram em vazamentos conhecidos. Para conferir, mandamos ao serviço Have I Been Pwned só os 5 primeiros caracteres de um código embaralhado da senha; a senha nunca sai do nosso servidor.',
          'Confirmação do e-mail por link logo depois do cadastro.',
          'Pacotes do app e do servidor revisados e atualizados quando aparece uma falha conhecida.',
        ],
        'Nenhum sistema é 100% seguro. Se acontecer um incidente que possa trazer risco ou dano relevante, avisaremos você e a ANPD (art. 48).',
      ],
    },
    {
      h: '10. Cookies e armazenamento no aparelho',
      body: [
        'Usamos apenas o que é essencial: um cookie de sessão (hc_session) para manter você conectado e o armazenamento local do aparelho para guardar seu progresso. No app, não usamos cookies de publicidade nem de análise de terceiros.',
        'Por serem estritamente necessários para o app funcionar, esses itens não dependem de consentimento e por isso não mostramos um aviso de cookies no app.',
        'Página de download (/baixar): é para onde vão os nossos anúncios no TikTok. Ela pergunta se pode usar o pixel do TikTok, uma ferramenta que conta visitas e toques no botão de baixar para sabermos se o anúncio funciona. Ele só é ligado depois que você aceita (consentimento, art. 7º, I, da LGPD), e recusar não muda nada. A página é isolada do app: o pixel não alcança a sua conta nem o que está guardado no aparelho. Para voltar atrás, é só fechar a página: a escolha não fica guardada.',
        'Fora esse pixel, o app e o site não carregam fontes, vídeos, anúncios nem botões de redes sociais de outras empresas: tudo vem do nosso próprio servidor.',
      ],
    },
    {
      h: '11. Mudanças nesta política',
      body: [
        'Se mudarmos algo importante, avisaremos no app antes de a mudança valer. A data da versão atual fica no topo desta página.',
      ],
    },
    {
      h: '12. Fale com a gente',
      body: [[I.controlador, I.documento && `CNPJ ${I.documento}`, I.cidade, I.email].filter(Boolean).join(' · ')],
    },
  ],
};

export const TERMS: LegalDoc = {
  id: 'termos',
  title: 'Termos de Uso',
  summary: [
    'O Lumbi é um app de autocuidado com um bichinho virtual. Ele não é serviço médico nem nutricional.',
    'As calorias são estimativas. Antes de mudar sua alimentação ou começar exercícios, converse com um profissional de saúde.',
    'Seja gentil na comunidade. Conteúdo que machuca alguém é removido.',
    'Lumis e itens do app são virtuais e não valem dinheiro.',
  ],
  sections: [
    {
      h: '1. Aceitação',
      body: [
        `Estes Termos são um contrato entre você e ${I.controlador}${I.documento ? ` (CNPJ ${I.documento})` : ''}, responsável pelo Lumbi. Ao usar o app ou criar uma conta, você concorda com estes Termos e com a Política de Privacidade. Se não concordar, não use o app.`,
      ],
    },
    {
      h: '2. Quem pode usar',
      body: [
        [
          'Qualquer idade pode usar o Lumbi sem conta, com o progresso guardado só no aparelho.',
          'Menores de 13 anos só podem criar conta com a autorização de um responsável, que aceita estes Termos em nome deles. A parte social fica desligada para essa idade.',
          'Adolescentes de 13 a 17 anos devem usar com o conhecimento de um responsável. Para eles, o app não mostra números de peso nem de calorias.',
        ],
      ],
    },
    {
      h: '3. O Lumbi não é tratamento de saúde',
      body: [
        'O Lumbi ajuda a criar hábitos com um bichinho virtual. Ele não faz diagnóstico, não prescreve dieta nem treino e não substitui médico, nutricionista, educador físico ou psicólogo.',
        [
          'As calorias das missões e do cardápio são estimativas aproximadas, baseadas em tabelas e médias. O valor real muda de pessoa para pessoa.',
          'O app limita o ritmo de perda ou ganho de peso para manter metas seguras, mas quem decide e acompanha sua saúde é você, com um profissional.',
          'O "Meu ciclo" mostra estimativas pela média das datas que você marca. Ele não calcula período fértil e não serve para evitar nem planejar gravidez.',
          'Se você tem alguma condição de saúde, está grávida, tem ou já teve transtorno alimentar, procure um profissional antes de mudar sua alimentação ou rotina de exercícios.',
          'Se estiver passando por um momento difícil, procure ajuda: o CVV atende de graça pelo telefone 188 e pelo site cvv.org.br, 24 horas. Em emergência, ligue 192 (SAMU).',
        ],
      ],
    },
    {
      h: '4. Sua conta',
      body: [
        [
          'Use dados verdadeiros e um e-mail que seja seu.',
          'Guarde sua senha com cuidado e não a compartilhe. Se esquecer, use "Esqueci minha senha".',
          'Cada conta é de uma pessoa só. Você responde pelo que for feito com ela.',
          'Você pode excluir a conta quando quiser, em Ajustes.',
        ],
      ],
    },
    {
      h: '5. Regras da comunidade',
      body: [
        'Amigos e grupos existem para apoio e carinho. Não é permitido:',
        [
          'Ofender, humilhar, ameaçar ou fazer bullying, inclusive sobre corpo e peso.',
          'Publicar conteúdo sexual, violento, de ódio ou discriminatório.',
          'Incentivar dietas extremas, jejum perigoso, transtornos alimentares ou automutilação.',
          'Postar dados pessoais ou fotos de outras pessoas sem permissão.',
          'Fazer spam, golpes, propaganda ou se passar por outra pessoa.',
          'Tentar burlar a segurança do app ou acessar contas e dados de outras pessoas.',
        ],
        'Comentários passam por um filtro automático de gentileza, e posts com várias denúncias ficam escondidos até a análise. Podemos remover conteúdo e suspender ou encerrar contas que desrespeitem estas regras. Se achar que a decisão foi errada, peça revisão pelo nosso e-mail.',
      ],
    },
    {
      h: '6. O que você publica',
      body: [
        'O que você posta continua sendo seu. Você nos autoriza a guardar e mostrar esse conteúdo dentro do app, apenas para as pessoas com quem você escolheu compartilhar (amigos e grupos), pelo tempo em que ele estiver publicado. Ao apagar o post ou a conta, ele sai do app. Só publique o que você tem direito de publicar.',
        `Se algo publicado no app usa sua imagem, sua obra ou outro direito seu sem permissão, avise pelo e-mail ${I.email} com o link ou a descrição do post, quem você é e qual direito foi violado. Analisamos e, se for o caso, removemos o conteúdo e avisamos quem publicou. Imagens íntimas divulgadas sem autorização são removidas assim que recebemos o aviso (Marco Civil da Internet, art. 21).`,
      ],
    },
    {
      h: '7. Lumis e itens virtuais',
      body: [
        [
          'Lumis são a moeda do app. Você ganha cuidando do Lumbi, cumprindo missões e jogando no parque de jogos (até 8 partidas premiadas por dia).',
          'Quem assina o Lumbi+ recebe uma mesada de 500 lumis por semana (pega no app, uma vez por semana, enquanto o Plus estiver ativo) e um martelinho por mês, além da trilha Plus da temporada (lumis, baús e fantasias exclusivas em cada degrau, liberados pelos dias ativos no mês). Tudo isso faz parte dos benefícios do Plus: lumis não são vendidas avulsas.',
          'Lumis, roupas, pelagens, móveis e outros itens são licenças de uso dentro do app. Eles não têm valor em dinheiro, não podem ser trocados por dinheiro nem vendidos fora do app.',
          'Presentes entre amigos são permitidos dentro do app.',
          'Podemos ajustar preços em lumis, itens e temporadas para manter o jogo equilibrado.',
        ],
        'Baús: abrem só com lumis do app. Não existe compra avulsa de lumis, baús ou chances com dinheiro, e a assinatura Lumbi+ não dá baús. Os itens dos baús são só enfeites (roupas e decoração): não mudam missões, saúde, nível nem progresso.',
        'As chances de cada raridade aparecem na loja antes de abrir e já contam a proteção contra azar: depois de alguns baús sem item raro, a chance de raro sobe, e há um limite garantido. Item repetido vira fragmentos, que podem ser trocados na Oficina pelo item que você escolher.',
        'Para menores de 18 anos, o baú é revelado: o item aparece antes da compra e é exatamente ele que vem. Nada é sorteado na hora da compra.',
      ],
    },
    {
      h: '8. Lumbi+ (assinatura)',
      body: [
        [
          'O Lumbi+ libera itens e recursos extras. O preço, o período e a forma de renovação aparecem antes de você confirmar.',
          'O teste grátis é feito pela Google Play ou pela App Store, com a sua forma de pagamento cadastrada na loja, e pode ser usado uma vez. Nada é cobrado durante o teste. Se você não cancelar até o fim dele, a assinatura começa e é cobrada no plano escolhido.',
          'Quando a assinatura for paga pela Google Play ou pela App Store, a cobrança, a renovação automática e o cancelamento seguem a conta da loja. Você pode cancelar quando quiser nas configurações da loja, e o acesso continua até o fim do período já pago.',
          'Você pode desistir da compra em até 7 dias a partir da contratação e receber o valor de volta (Código de Defesa do Consumidor, art. 49). Peça pela loja ou pelo nosso e-mail. O passo a passo está na Política de Reembolso.',
        ],
      ],
    },
    {
      h: '8.1 Guardiões do Lumbi',
      body: [
        [
          'Quem não pode pagar o Lumbi+ pode pedir um de presente. Os pedidos formam uma fila por ordem de chegada; quando um Guardião paga, cada vaga vira 1 mês (ou 1 ano) de Lumbi+ para a próxima pessoa da fila. Não prometemos prazo, porque depende de quantos Guardiões existirem.',
          'Ser Guardião é para maiores de 18 anos e só pelo site, com pagamento único pelo Mercado Pago (Pix ou cartão). Não há renovação automática.',
          'O Guardião escolhe o nível (Aliado, Protetor ou Super-herói, com valor livre), o nome no mural (ou anônimo) e um recadinho opcional, que passa pelo filtro de gentileza. Como agradecimento, ganha lumis no app (100 por pessoa ajudada, até 3.000 por pedido).',
          'O valor pago não é doação para entidade beneficente nem gera recibo para imposto de renda: é a compra de assinaturas do Lumbi+ para outras pessoas.',
          'Você pode desistir em até 7 dias (Código de Defesa do Consumidor, art. 49). Se alguma vaga já tiver sido entregue, ela continua com a pessoa que recebeu e devolvemos o valor das vagas ainda não entregues.',
        ],
      ],
    },
    {
      h: '9. Propriedade intelectual',
      body: [
        'O nome Lumbi, o personagem Lumbi, as ilustrações, os textos, as músicas e o código do app são nossos ou licenciados para nós. Você pode usar o app para fins pessoais, mas não pode copiar, vender ou criar produtos a partir dele sem autorização.',
      ],
    },
    {
      h: '10. Funcionamento do app',
      body: [
        'Trabalhamos para o app funcionar bem, mas ele pode ter falhas, ficar fora do ar para manutenção ou mudar. Podemos criar, alterar ou retirar recursos. Se um dia o Lumbi for encerrado, avisaremos com pelo menos 30 dias de antecedência para você guardar seu progresso.',
        'Sem conta, seu progresso vive só no aparelho: se o aparelho for perdido ou os dados do navegador forem apagados, ele pode se perder. Por isso recomendamos criar uma conta ou guardar o código de backup.',
      ],
    },
    {
      h: '11. Responsabilidade',
      body: [
        'Respondemos pelo app nos limites da lei, incluindo o Código de Defesa do Consumidor. Não respondemos por decisões de saúde tomadas sem orientação profissional, nem pelo que outros usuários publicam, mas agimos rápido para remover conteúdo que desrespeite estes Termos quando ficamos sabendo dele.',
      ],
    },
    {
      h: '12. Mudanças nestes Termos',
      body: [
        'Se mudarmos estes Termos, avisaremos no app. Mudanças importantes só valem depois do aviso, e, quando a lei pedir, pediremos que você aceite de novo.',
      ],
    },
    {
      h: '13. Lei e foro',
      body: [
        'Estes Termos seguem as leis do Brasil. Qualquer disputa pode ser resolvida no foro da cidade onde você mora, como garante o Código de Defesa do Consumidor. Antes disso, fale com a gente: quase tudo se resolve por e-mail.',
        `Contato: ${I.email}`,
      ],
    },
  ],
};

export const REFUND: LegalDoc = {
  id: 'reembolso',
  title: 'Política de Reembolso',
  summary: [
    'Comprou e se arrependeu? Você tem 7 dias para desistir e receber o dinheiro de volta, sem precisar explicar o motivo.',
    'Assinatura pela Google Play ou App Store: o reembolso sai pela própria loja, no mesmo meio de pagamento.',
    'Guardiões (Pix ou cartão no site): devolvemos pelo Mercado Pago o valor das vagas que ainda não foram entregues.',
    'Lumis e itens virtuais do app não são vendidos com dinheiro, então não há o que reembolsar por eles.',
  ],
  sections: [
    {
      h: '1. Direito de arrependimento (7 dias)',
      body: [
        'Pelo Código de Defesa do Consumidor (art. 49), toda compra feita pela internet pode ser cancelada em até 7 dias corridos a partir da contratação, com devolução integral do valor pago. Isso vale para o Lumbi+ e para os Guardiões do Lumbi.',
      ],
    },
    {
      h: '2. Lumbi+ pela Google Play (Android)',
      body: [
        [
          'Nas primeiras 48 horas, você pode pedir o reembolso direto na Google Play: abra play.google.com, entre em Pagamentos e assinaturas → Orçamento e histórico, escolha a compra e toque em "Solicitar reembolso".',
          'Depois disso, e até 7 dias da contratação, peça pelo nosso e-mail: nós fazemos o reembolso pelo painel da Google Play.',
          'O dinheiro volta para a mesma forma de pagamento usada na loja, no prazo da Google e do seu banco ou cartão.',
        ],
      ],
    },
    {
      h: '3. Lumbi+ pela App Store (iPhone)',
      body: [
        [
          'A Apple cuida dos reembolsos das compras feitas no iPhone. Peça em reportaproblem.apple.com, entrando com o seu Apple ID e escolhendo a compra do Lumbi.',
          'Se tiver dificuldade, escreva para o nosso e-mail que ajudamos você no passo a passo.',
        ],
      ],
    },
    {
      h: '4. Cancelar a renovação automática',
      body: [
        'Cancelar a assinatura não é a mesma coisa que pedir reembolso: ao cancelar, a cobrança seguinte não acontece e o Lumbi+ continua até o fim do período já pago. Cancele quando quiser nas assinaturas da Google Play ou nos Ajustes do iPhone (seu nome → Assinaturas).',
        'Fora do prazo de 7 dias, o período já pago normalmente não é devolvido, a não ser em caso de cobrança indevida, falha nossa que impeça o uso ou quando a lei garantir.',
      ],
    },
    {
      h: '5. Guardiões do Lumbi (site, Mercado Pago)',
      body: [
        [
          'Você pode desistir em até 7 dias do pagamento. Escreva para o nosso e-mail com o e-mail usado no pagamento.',
          'As vagas de Lumbi+ que já foram entregues para alguém da fila continuam com quem recebeu; devolvemos o valor das vagas ainda não entregues.',
          'A devolução é feita pelo Mercado Pago, no mesmo meio de pagamento (Pix ou cartão), no prazo do Mercado Pago e do seu banco.',
          'Os lumis que você ganhou como agradecimento podem ser retirados da sua conta junto com o reembolso.',
        ],
      ],
    },
    {
      h: '6. Lumis, baús e itens do app',
      body: [
        'Lumis, baús, roupas, móveis e outros itens são ganhos dentro do app ou fazem parte dos benefícios do Lumbi+. Eles não são vendidos avulsos com dinheiro e não têm valor em dinheiro, por isso não são reembolsáveis. Se um item sumiu por erro nosso, avise que devolvemos o item.',
      ],
    },
    {
      h: '7. Cobrança que você não reconhece',
      body: [
        'Se apareceu uma cobrança do Lumbi que você não fez, fale com a gente na hora e também com a loja (Google ou Apple) ou com o Mercado Pago. Vamos conferir e, se não foi você, devolver o valor.',
      ],
    },
    {
      h: '8. Como pedir',
      body: [
        `Escreva para ${I.email} com: o e-mail da sua conta, o que foi comprado, a data e onde pagou (Google Play, App Store ou Mercado Pago). Respondemos em até 5 dias úteis.`,
        [I.controlador, I.documento && `CNPJ ${I.documento}`, I.cidade, I.email].filter(Boolean).join(' · '),
      ],
    },
  ],
};

export const LEGAL: Record<LegalId, LegalDoc> = { privacidade: PRIVACY, termos: TERMS, reembolso: REFUND };

export function formatLegalDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  return `${d} de ${months[m - 1]} de ${y}`;
}

/** Os campos de LEGAL_INFO ainda estão com [colchetes]? (O servidor avisa no terminal.) */
export function legalPlaceholders(): string[] {
  return Object.entries(LEGAL_INFO)
    .filter(([, v]) => /^\[.*\]$/.test(v))
    .map(([k]) => k);
}
