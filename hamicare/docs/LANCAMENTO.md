# Checklist de lançamento (do vídeo "Things I ALWAYS Do Before Launching New Apps", Chris Raroque)

Resumo das 6 coisas que ele faz em todo app antes de lançar, e como está cada uma no Lumbi.

| # | O que fazer | Para quê | Lumbi |
| - | ----------- | -------- | ----- |
| 1 | **Lista de espera** (página com e-mail e uma imagem, antes de terminar o app) | Medir interesse, achar testadores e ter gente avisada no dia do lançamento | ✅ No site (`/site#iphone`): "Usa iPhone? Me avise". A lista aparece no Admin → Ideias (botão Copiar) |
| 2 | **Métricas dentro do app** desde o começo | Ver onde as pessoas desistem e por quê | ✅ Admin → Painel (ativos, assinantes, receita) e coortes de retenção (voltaram no dia 1, 7, 14, 30) |
| 3 | **Mural de ideias com votos** (ele usa Canny/UserJot) | As pessoas pedem e votam; você faz o que mais pedem. Ele disse que não ter isso foi o maior erro dele | ✅ Menu → Comunidade → **Ideias para o Lumbi**. Moderação em Admin → Ideias |
| 4 | **Sequência de e-mails** (ele usa Loops), não só boas-vindas | Trazer de volta quem some e ensinar o que a pessoa não descobriu | ✅ Boas-vindas, 5 dicas em 14 dias e "o Lumbi está com saudade" depois de 7 dias sem abrir |
| 5 | **Página da loja caprichada** (3–4 dias só nas capturas, título, descrição, tags) | A loja dá um empurrão nas primeiras ~2 semanas: não desperdiçar | 📝 Textos prontos em `docs/lojas/ASO.md` |
| 6 | **Site de apresentação** (separado da lista de espera) | Mostrar o app e levar para a loja | ✅ `/site` (vale caprichar, mas não segurar o lançamento por ele) |

## Quando lançar

Ele lança quando, no teste beta, **as pessoas continuam usando depois de alguns dias** (não somem no dia 1).
No Lumbi, olhe Admin → Painel → coortes: se o "dia 7" estiver bom, é hora.

## Como lançar

- Mande e-mail para a lista de espera no dia.
- Poste nas redes (TikTok, Instagram, YouTube) no mesmo dia.
- Lançamento grande: aqueça uma semana antes (prévias, bastidores), peça para amigos postarem no dia, e
  divulgue em comunidades (Reddit, grupos, fóruns de autocuidado e de TDAH/ansiedade, com cuidado e sem spam).
- Aproveite as 2 primeiras semanas de empurrão da loja: responda avaliações e corrija bugs rápido.

## Como funciona o que foi feito

**Mural de ideias.** Quem tem 13 anos ou mais manda uma ideia (até 3 por dia; telefone, @ e links são
barrados). Ninguém vê a ideia, só a equipe. Em Admin → Ideias você ajusta o texto (tire nomes e dados
pessoais), publica, marca como "planejada" ou "feita", ou recusa. Todo mundo com conta vota nas publicadas,
inclusive quem tem até 12 anos (eles só votam, não escrevem).

**E-mails de acompanhamento.** O servidor confere a cada 30 minutos (junto com os lembretes) e manda:
- boas-vindas ~5 min depois de criar a conta;
- dicas nos dias 1 (widget), 3 (lembretes e água), 5 (bem-estar), 8 (amigos e Copa) e 12 (mural de ideias);
- "o Lumbi está com saudade" para quem ficou de 7 a 30 dias sem abrir (uma vez por sumiço, no máximo a cada 60 dias),
  pedindo uma frase sobre o que fez a pessoa parar: as respostas chegam no e-mail que manda os e-mails (MAIL_FROM).

Só para maiores de 18, no máximo um por dia, até 40 por rodada (cabe no plano grátis do Brevo, 300/dia).
A sequência de boas-vindas vale para contas criadas a partir de 17/12/2026 (quem já usava não recebe tudo
de uma vez). Todo e-mail tem "Parar de receber", e dá para desligar em Ajustes → Lembretes → Dicas por e-mail.
Precisa do e-mail configurado no Render (Brevo, Resend ou SMTP), o mesmo do "Esqueci minha senha".

A Política de Privacidade foi atualizada (17/12/2026) para contar dos e-mails, do mural e da lista de espera.
