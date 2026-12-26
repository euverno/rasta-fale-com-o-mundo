/* =========================================================
   Rasta — conteúdo dos cursos
   Cada aula tem 4 "itens" (termo, tradução, emoji, pronúncia
   aproximada em português, frase de exemplo e tradução).
   Os desafios (lições e provas) são gerados a partir deles.
   ========================================================= */

const LEVELS = [
  { id: 'basico', label: 'Básico', num: 1, desc: 'Para dar os primeiros passos' },
  { id: 'medio', label: 'Médio', num: 2, desc: 'Para o dia a dia e viagens' },
  { id: 'avancado', label: 'Avançado', num: 3, desc: 'Para soar natural e confiante' }
];

const COURSES = {
  en: {
    id: 'en',
    name: 'Inglês',
    lower: 'inglês',
    flag: '🇺🇸',
    badge: 'EN',
    tts: 'en-US',
    accent: '#0E9F9F',
    accentDark: '#0A6E74',
    soft: '#DDF5F3',
    levels: {
      basico: {
        lessons: [
          {
            id: 'l1', title: 'Primeiros passos', desc: 'Cumprimentos e gentilezas', icon: '👋',
            items: [
              { t: 'Hello', tr: 'Olá', emoji: '👋', ph: 'rélou', ex: 'Hello! My name is Ana.', exTr: 'Olá! Meu nome é Ana.' },
              { t: 'Good morning', tr: 'Bom dia', emoji: '🌅', ph: 'gud mórnin', ex: 'Good morning, teacher!', exTr: 'Bom dia, professor!' },
              { t: 'Goodbye', tr: 'Tchau / Adeus', emoji: '🚪', ph: 'gud bái', ex: 'Goodbye! See you tomorrow.', exTr: 'Tchau! Até amanhã.' },
              { t: 'Thank you', tr: 'Obrigado(a)', emoji: '🙏', ph: 'sénk iu', ex: 'Thank you very much!', exTr: 'Muito obrigado!' }
            ]
          },
          {
            id: 'l2', title: 'Quem sou eu', desc: 'Apresentação e idade', icon: '🙋',
            items: [
              { t: 'My name is', tr: 'Meu nome é / Eu me chamo', emoji: '🪪', ph: 'mai néim iz', ex: 'My name is Lucas.', exTr: 'Meu nome é Lucas.' },
              { t: 'Nice to meet you', tr: 'Prazer em conhecer você', emoji: '🤝', ph: 'náis tu mítiu', ex: 'Nice to meet you, Maria!', exTr: 'Prazer em conhecer você, Maria!' },
              { t: 'I am', tr: 'Eu sou / estou', emoji: '🧍', ph: 'ái émi', ex: 'I am a student.', exTr: 'Eu sou estudante.' },
              { t: 'How are you?', tr: 'Como você está?', emoji: '🙂', ph: 'ráu ar iú', ex: 'Hi! How are you?', exTr: 'Oi! Como você está?' }
            ]
          },
          {
            id: 'l3', title: 'Números e idade', desc: 'Contar de um a três', icon: '🔢',
            items: [
              { t: 'one', tr: 'um', emoji: '1️⃣', ph: 'uán', ex: 'I have one brother.', exTr: 'Eu tenho um irmão.' },
              { t: 'two', tr: 'dois', emoji: '2️⃣', ph: 'tú', ex: 'I have two cats.', exTr: 'Eu tenho dois gatos.' },
              { t: 'three', tr: 'três', emoji: '3️⃣', ph: 'trí', ex: 'She has three books.', exTr: 'Ela tem três livros.' },
              { t: 'How old are you?', tr: 'Quantos anos você tem?', emoji: '🎂', ph: 'ráu ôud ar iú', ex: 'How old are you? I am ten.', exTr: 'Quantos anos você tem? Eu tenho dez.' }
            ]
          },
          {
            id: 'l4', title: 'Comida e bebida', desc: 'Na mesa e no café', icon: '🍎',
            items: [
              { t: 'water', tr: 'água', emoji: '💧', ph: 'uóter', ex: 'I drink water every day.', exTr: 'Eu bebo água todos os dias.' },
              { t: 'bread', tr: 'pão', emoji: '🍞', ph: 'bréd', ex: 'I eat bread for breakfast.', exTr: 'Eu como pão no café da manhã.' },
              { t: 'apple', tr: 'maçã', emoji: '🍎', ph: 'ápou', ex: 'The apple is red.', exTr: 'A maçã é vermelha.' },
              { t: 'I like', tr: 'Eu gosto de', emoji: '❤️', ph: 'ái láik', ex: 'I like coffee.', exTr: 'Eu gosto de café.' }
            ]
          }
        ]
      },
      medio: {
        lessons: [
          {
            id: 'l1', title: 'Rotina diária', desc: 'Do acordar ao dormir', icon: '⏰',
            items: [
              { t: 'wake up', tr: 'acordar', emoji: '⏰', ph: 'uêik áp', ex: 'I wake up at six.', exTr: 'Eu acordo às seis.' },
              { t: 'breakfast', tr: 'café da manhã', emoji: '🍳', ph: 'brékfâst', ex: 'I have breakfast at seven.', exTr: 'Eu tomo café da manhã às sete.' },
              { t: 'go to work', tr: 'ir ao trabalho', emoji: '💼', ph: 'gôu tu uórk', ex: 'I go to work by bus.', exTr: 'Eu vou ao trabalho de ônibus.' },
              { t: 'go to bed', tr: 'ir para a cama', emoji: '🛏️', ph: 'gôu tu béd', ex: 'I go to bed at ten.', exTr: 'Eu vou para a cama às dez.' }
            ]
          },
          {
            id: 'l2', title: 'Viajando', desc: 'No aeroporto e no hotel', icon: '✈️',
            items: [
              { t: 'airport', tr: 'aeroporto', emoji: '✈️', ph: 'érport', ex: 'The airport is far from here.', exTr: 'O aeroporto fica longe daqui.' },
              { t: 'ticket', tr: 'passagem / bilhete', emoji: '🎫', ph: 'tíket', ex: 'I need a ticket to London.', exTr: 'Eu preciso de uma passagem para Londres.' },
              { t: 'luggage', tr: 'bagagem', emoji: '🧳', ph: 'láguedj', ex: 'Where is my luggage?', exTr: 'Onde está a minha bagagem?' },
              { t: 'Where is...?', tr: 'Onde fica...?', emoji: '📍', ph: 'uér iz', ex: 'Where is the hotel?', exTr: 'Onde fica o hotel?' }
            ]
          },
          {
            id: 'l3', title: 'Trabalho e estudos', desc: 'Sua rotina profissional', icon: '💻',
            items: [
              { t: 'meeting', tr: 'reunião', emoji: '👥', ph: 'míting', ex: 'The meeting starts at nine.', exTr: 'A reunião começa às nove.' },
              { t: 'I work', tr: 'eu trabalho', emoji: '💼', ph: 'ái uórk', ex: 'I work at a bank.', exTr: 'Eu trabalho em um banco.' },
              { t: 'I study', tr: 'eu estudo', emoji: '📚', ph: 'ái stádi', ex: 'I study English every day.', exTr: 'Eu estudo inglês todos os dias.' },
              { t: 'busy', tr: 'ocupado(a)', emoji: '🐝', ph: 'bízi', ex: 'I am very busy today.', exTr: 'Eu estou muito ocupado hoje.' }
            ]
          },
          {
            id: 'l4', title: 'Sentimentos e opiniões', desc: 'Como você se sente e o que pensa', icon: '💬',
            items: [
              { t: 'happy', tr: 'feliz', emoji: '😄', ph: 'répi', ex: 'I am happy today.', exTr: 'Eu estou feliz hoje.' },
              { t: 'tired', tr: 'cansado(a)', emoji: '😴', ph: 'táiard', ex: 'She is tired after work.', exTr: 'Ela está cansada depois do trabalho.' },
              { t: 'I think', tr: 'eu acho / eu penso', emoji: '🤔', ph: 'ái fínk', ex: 'I think this book is good.', exTr: 'Eu acho este livro bom.' },
              { t: 'because', tr: 'porque', emoji: '➡️', ph: 'bikóz', ex: 'I am happy because it is Friday.', exTr: 'Eu estou feliz porque é sexta-feira.' }
            ]
          }
        ]
      },
      avancado: {
        lessons: [
          {
            id: 'l1', title: 'Expressões do dia a dia', desc: 'Fale como um nativo', icon: '🗣️',
            items: [
              { t: "It's up to you", tr: 'Depende de você / Você que sabe', emoji: '🤷', ph: 'its áp tu iú', ex: "We can stay or go. It's up to you.", exTr: 'Podemos ficar ou ir. Você que sabe.' },
              { t: 'Never mind', tr: 'Deixa pra lá / Não tem problema', emoji: '🙅', ph: 'néver máind', ex: "Oh, never mind, it's not important.", exTr: 'Ah, deixa pra lá, não é importante.' },
              { t: 'Keep in touch', tr: 'Mantenha contato', emoji: '📱', ph: 'kíp in tátch', ex: 'Keep in touch after you move.', exTr: 'Mantenha contato depois que você se mudar.' },
              { t: 'By the way', tr: 'A propósito / Aliás', emoji: '💡', ph: 'bái dâ uéi', ex: 'By the way, I loved your idea.', exTr: 'A propósito, eu adorei sua ideia.' }
            ]
          },
          {
            id: 'l2', title: 'No trabalho', desc: 'Vocabulário profissional', icon: '🏢',
            items: [
              { t: 'deadline', tr: 'prazo final', emoji: '📅', ph: 'dédlain', ex: 'The deadline is next Friday.', exTr: 'O prazo final é na próxima sexta-feira.' },
              { t: "I'd rather", tr: 'Eu prefiro', emoji: '⚖️', ph: 'áid réder', ex: "I'd rather have a video call.", exTr: 'Eu prefiro ter uma chamada de vídeo.' },
              { t: 'figure out', tr: 'descobrir / resolver', emoji: '🧩', ph: 'fíguer áut', ex: 'We need to figure out a solution.', exTr: 'Precisamos encontrar uma solução.' },
              { t: 'in charge of', tr: 'responsável por', emoji: '🎯', ph: 'in tchárdj óv', ex: 'She is in charge of the project.', exTr: 'Ela é responsável pelo projeto.' }
            ]
          },
          {
            id: 'l3', title: 'Conversa avançada', desc: 'Conectivos e opiniões', icon: '🎭',
            items: [
              { t: 'on the other hand', tr: 'por outro lado', emoji: '✋', ph: 'ón di áder rénd', ex: "It's expensive. On the other hand, it's very good.", exTr: 'É caro. Por outro lado, é muito bom.' },
              { t: 'as far as I know', tr: 'pelo que eu sei', emoji: '🧠', ph: 'az fár az ái nôu', ex: 'As far as I know, the store is open.', exTr: 'Pelo que eu sei, a loja está aberta.' },
              { t: 'make up your mind', tr: 'decidir / se decidir', emoji: '🤯', ph: 'mêik áp iór máind', ex: 'You need to make up your mind soon.', exTr: 'Você precisa se decidir logo.' },
              { t: 'look forward to', tr: 'estar ansioso por / aguardar com expectativa', emoji: '🌟', ph: 'lúk fórduard tu', ex: 'I look forward to hearing from you.', exTr: 'Aguardo com expectativa o seu retorno.' }
            ]
          },
          {
            id: 'l4', title: 'Nuances e phrasal verbs', desc: 'Soe natural em qualquer conversa', icon: '🎓',
            items: [
              { t: 'get used to', tr: 'se acostumar com', emoji: '🔄', ph: 'gét iúst tu', ex: 'You will get used to the new schedule.', exTr: 'Você vai se acostumar com a nova agenda.' },
              { t: 'run out of', tr: 'ficar sem / acabar', emoji: '🪫', ph: 'rán áut óv', ex: 'We run out of coffee every week.', exTr: 'Ficamos sem café toda semana.' },
              { t: 'take for granted', tr: 'dar como garantido / não valorizar', emoji: '💎', ph: 'têik fór gránterd', ex: "Don't take your health for granted.", exTr: 'Não dê sua saúde como garantida.' },
              { t: 'that being said', tr: 'dito isso / ainda assim', emoji: '🗯️', ph: 'dét bíing séd', ex: 'That being said, we still need more time.', exTr: 'Dito isso, ainda precisamos de mais tempo.' }
            ]
          }
        ]
      }
    }
  },

  es: {
    id: 'es',
    name: 'Espanhol',
    lower: 'espanhol',
    flag: '🇪🇸',
    badge: 'ES',
    tts: 'es-ES',
    accent: '#F26B3A',
    accentDark: '#B4431C',
    soft: '#FFE7DB',
    levels: {
      basico: {
        lessons: [
          {
            id: 'l1', title: 'Olá e apresentações', desc: 'Cumprimentos e gentilezas', icon: '👋',
            items: [
              { t: 'Hola', tr: 'Olá', emoji: '👋', ph: 'óla', ex: 'Hola, ¿cómo estás?', exTr: 'Olá, como você está?' },
              { t: 'Buenos días', tr: 'Bom dia', emoji: '🌅', ph: 'buênos días', ex: '¡Buenos días, señora!', exTr: 'Bom dia, senhora!' },
              { t: 'Me llamo', tr: 'Meu nome é / Eu me chamo', emoji: '🪪', ph: 'me iámo', ex: 'Me llamo Ana.', exTr: 'Meu nome é Ana.' },
              { t: 'Gracias', tr: 'Obrigado(a)', emoji: '🙏', ph: 'grásias', ex: 'Muchas gracias por tu ayuda.', exTr: 'Muito obrigado pela sua ajuda.' }
            ]
          },
          {
            id: 'l2', title: 'Perguntas úteis', desc: 'Pergunte e cumprimente', icon: '❓',
            items: [
              { t: '¿Cómo estás?', tr: 'Como você está?', emoji: '🙂', ph: 'cómo estás', ex: 'Hola, ¿cómo estás?', exTr: 'Olá, como você está?' },
              { t: '¿Qué tal?', tr: 'Tudo bem? / Que tal?', emoji: '🤙', ph: 'qué tál', ex: '¡Hola! ¿Qué tal?', exTr: 'Oi! Tudo bem?' },
              { t: '¿Cuántos años tienes?', tr: 'Quantos anos você tem?', emoji: '🎂', ph: 'kuántos ánhos tiénes', ex: '¿Cuántos años tienes? Tengo diez.', exTr: 'Quantos anos você tem? Tenho dez.' },
              { t: 'Mucho gusto', tr: 'Prazer em conhecer você', emoji: '🤝', ph: 'mútcho gústo', ex: 'Mucho gusto, Carlos.', exTr: 'Prazer em conhecer você, Carlos.' }
            ]
          },
          {
            id: 'l3', title: 'Números e cores', desc: 'Contar e descrever', icon: '🎨',
            items: [
              { t: 'uno', tr: 'um', emoji: '1️⃣', ph: 'úno', ex: 'Solo necesito uno.', exTr: 'Só preciso de um.' },
              { t: 'dos', tr: 'dois', emoji: '2️⃣', ph: 'dos', ex: 'Quiero dos cafés.', exTr: 'Quero dois cafés.' },
              { t: 'rojo', tr: 'vermelho', emoji: '🔴', ph: 'róho', ex: 'El coche es rojo.', exTr: 'O carro é vermelho.' },
              { t: 'azul', tr: 'azul', emoji: '🔵', ph: 'asúl', ex: 'El cielo es azul.', exTr: 'O céu é azul.' }
            ]
          },
          {
            id: 'l4', title: 'Comida e dia a dia', desc: 'Na mesa e em casa', icon: '🥘',
            items: [
              { t: 'agua', tr: 'água', emoji: '💧', ph: 'água', ex: 'Bebo agua todos los días.', exTr: 'Bebo água todos os dias.' },
              { t: 'pan', tr: 'pão', emoji: '🍞', ph: 'pan', ex: 'Como pan en el desayuno.', exTr: 'Como pão no café da manhã.' },
              { t: 'me gusta', tr: 'eu gosto de', emoji: '❤️', ph: 'me gústa', ex: 'Me gusta el café.', exTr: 'Eu gosto de café.' },
              { t: 'casa', tr: 'casa', emoji: '🏠', ph: 'kása', ex: 'Mi casa es pequeña.', exTr: 'Minha casa é pequena.' }
            ]
          }
        ]
      },
      medio: {
        lessons: [
          {
            id: 'l1', title: 'Rotina diária', desc: 'Do acordar ao dormir', icon: '⏰',
            items: [
              { t: 'Me despierto', tr: 'eu acordo', emoji: '⏰', ph: 'me despjérto', ex: 'Me despierto a las seis.', exTr: 'Eu acordo às seis.' },
              { t: 'el desayuno', tr: 'o café da manhã', emoji: '🍳', ph: 'el desaiúno', ex: 'El desayuno está listo.', exTr: 'O café da manhã está pronto.' },
              { t: 'Voy al trabajo', tr: 'eu vou ao trabalho', emoji: '💼', ph: 'bói al trabáho', ex: 'Voy al trabajo en autobús.', exTr: 'Eu vou ao trabalho de ônibus.' },
              { t: 'Me acuesto', tr: 'eu vou para a cama', emoji: '🛏️', ph: 'me akuésto', ex: 'Me acuesto a las diez.', exTr: 'Eu vou para a cama às dez.' }
            ]
          },
          {
            id: 'l2', title: 'Viajando', desc: 'No aeroporto e no hotel', icon: '✈️',
            items: [
              { t: 'el aeropuerto', tr: 'o aeroporto', emoji: '✈️', ph: 'el aeropuérto', ex: 'El aeropuerto está lejos de aquí.', exTr: 'O aeroporto fica longe daqui.' },
              { t: 'el billete', tr: 'a passagem / o bilhete', emoji: '🎫', ph: 'el biiétte', ex: 'Necesito un billete a Madrid.', exTr: 'Preciso de uma passagem para Madri.' },
              { t: 'el equipaje', tr: 'a bagagem', emoji: '🧳', ph: 'el ekipáhe', ex: '¿Dónde está mi equipaje?', exTr: 'Onde está a minha bagagem?' },
              { t: '¿Dónde está...?', tr: 'Onde fica...?', emoji: '📍', ph: 'dónde está', ex: '¿Dónde está el hotel?', exTr: 'Onde fica o hotel?' }
            ]
          },
          {
            id: 'l3', title: 'Trabalho e estudos', desc: 'Sua rotina profissional', icon: '💼',
            items: [
              { t: 'la reunión', tr: 'a reunião', emoji: '👥', ph: 'la reunión', ex: 'La reunión empieza a las nueve.', exTr: 'A reunião começa às nove.' },
              { t: 'Yo trabajo', tr: 'eu trabalho', emoji: '💼', ph: 'io trabáho', ex: 'Yo trabajo en un banco.', exTr: 'Eu trabalho em um banco.' },
              { t: 'Estudio', tr: 'eu estudo', emoji: '📚', ph: 'estúdio', ex: 'Estudio inglés todos los días.', exTr: 'Eu estudo inglês todos os dias.' },
              { t: 'ocupado', tr: 'ocupado(a)', emoji: '🐝', ph: 'okupádo', ex: 'Estoy muy ocupado hoy.', exTr: 'Estou muito ocupado hoje.' }
            ]
          },
          {
            id: 'l4', title: 'Sentimentos e opiniões', desc: 'Como você se sente e o que pensa', icon: '💬',
            items: [
              { t: 'feliz', tr: 'feliz', emoji: '😄', ph: 'felís', ex: 'Estoy feliz hoy.', exTr: 'Estou feliz hoje.' },
              { t: 'cansado', tr: 'cansado(a)', emoji: '😴', ph: 'kansádo', ex: 'Él está cansado después del trabajo.', exTr: 'Ele está cansado depois do trabalho.' },
              { t: 'creo que', tr: 'eu acho que', emoji: '🤔', ph: 'kréo ke', ex: 'Creo que este libro es bueno.', exTr: 'Eu acho que este livro é bom.' },
              { t: 'porque', tr: 'porque', emoji: '➡️', ph: 'pórke', ex: 'Estoy feliz porque es viernes.', exTr: 'Estou feliz porque é sexta-feira.' }
            ]
          }
        ]
      },
      avancado: {
        lessons: [
          {
            id: 'l1', title: 'Expressões do dia a dia', desc: 'Fale como um nativo', icon: '🗣️',
            items: [
              { t: 'vale la pena', tr: 'vale a pena', emoji: '💎', ph: 'bále la péna', ex: 'Vale la pena intentarlo.', exTr: 'Vale a pena tentar.' },
              { t: 'de repente', tr: 'de repente / talvez', emoji: '⚡', ph: 'de repénte', ex: 'De repente, empezó a llover.', exTr: 'De repente, começou a chover.' },
              { t: 'sin embargo', tr: 'no entanto / porém', emoji: '🔄', ph: 'sin embárgo', ex: 'Es caro; sin embargo, lo compraré.', exTr: 'É caro; no entanto, vou comprá-lo.' },
              { t: 'por si acaso', tr: 'por precaução / só por garantia', emoji: '☂️', ph: 'por si akáso', ex: 'Lleva un paraguas por si acaso.', exTr: 'Leve um guarda-chuva por precaução.' }
            ]
          },
          {
            id: 'l2', title: 'Trabalho e negócios', desc: 'Vocabulário profissional', icon: '🏢',
            items: [
              { t: 'la fecha límite', tr: 'o prazo final', emoji: '📅', ph: 'la fétcha límete', ex: 'La fecha límite es el próximo viernes.', exTr: 'O prazo final é na próxima sexta-feira.' },
              { t: 'Prefiero', tr: 'eu prefiro', emoji: '⚖️', ph: 'prefiéro', ex: 'Prefiero una videollamada.', exTr: 'Prefiro uma chamada de vídeo.' },
              { t: 'Me doy cuenta', tr: 'eu percebo / me dou conta', emoji: '🧩', ph: 'me dói kuénta', ex: 'Me doy cuenta de que tienes razón.', exTr: 'Percebo que você tem razão.' },
              { t: 'a cargo de', tr: 'responsável por / no comando de', emoji: '🎯', ph: 'a kárgo de', ex: 'Estoy a cargo de las ventas.', exTr: 'Estou responsável pelas vendas.' }
            ]
          },
          {
            id: 'l3', title: 'Conversa avançada', desc: 'Conectivos e opiniões', icon: '🎭',
            items: [
              { t: 'por un lado', tr: 'por um lado', emoji: '✋', ph: 'por un ládo', ex: 'Por un lado, el plan es bueno.', exTr: 'Por um lado, o plano é bom.' },
              { t: 'que yo sepa', tr: 'pelo que eu sei', emoji: '🧠', ph: 'ke jo sépa', ex: 'Que yo sepa, la tienda está abierta.', exTr: 'Pelo que eu sei, a loja está aberta.' },
              { t: 'tomar una decisión', tr: 'tomar uma decisão', emoji: '🤯', ph: 'tomár úna desisión', ex: 'Tienes que tomar una decisión pronto.', exTr: 'Você tem que tomar uma decisão logo.' },
              { t: 'Tengo ganas de', tr: 'estou com vontade de', emoji: '🌟', ph: 'téngo gánas de', ex: 'Tengo ganas de viajar contigo.', exTr: 'Estou com vontade de viajar com você.' }
            ]
          },
          {
            id: 'l4', title: 'Nuances e expressões', desc: 'Soe natural em qualquer conversa', icon: '🎓',
            items: [
              { t: 'acostumbrarse a', tr: 'se acostumar com', emoji: '🔄', ph: 'akostumbrárse a', ex: 'Es fácil acostumbrarse a este lugar.', exTr: 'É fácil se acostumar com este lugar.' },
              { t: 'Me quedé sin', tr: 'eu fiquei sem', emoji: '🪫', ph: 'me kedé sin', ex: 'Me quedé sin café esta mañana.', exTr: 'Fiquei sem café esta manhã.' },
              { t: 'dar por hecho', tr: 'dar como garantido', emoji: '💎', ph: 'dár por étcho', ex: 'Suelo dar por hecho que llegarás.', exTr: 'Costumo dar como garantido que você vai chegar.' },
              { t: 'Dicho esto', tr: 'dito isto', emoji: '🗯️', ph: 'dítcho ésto', ex: 'Dicho esto, necesitamos más tiempo.', exTr: 'Dito isto, precisamos de mais tempo.' }
            ]
          }
        ]
      }
    }
  }
};

/* Palavras extras para o tutor (fora das lições) */
const EXTRA_DICT = {
  en: [
    ['sim', 'yes', 'iés', 'Yes, please.', 'Sim, por favor.'],
    ['não', 'no', 'nôu', 'No, thank you.', 'Não, obrigado.'],
    ['por favor', 'please', 'plíz', 'Please, help me.', 'Por favor, me ajude.'],
    ['desculpe', 'sorry', 'sóri', "Sorry, I'm late.", 'Desculpe, estou atrasado.'],
    ['com licença', 'excuse me', 'ekskiúz mi', 'Excuse me, where is the station?', 'Com licença, onde fica a estação?'],
    ['hoje', 'today', 'tudêi', 'Today is Monday.', 'Hoje é segunda-feira.'],
    ['amanhã', 'tomorrow', 'tumórou', 'See you tomorrow!', 'Até amanhã!'],
    ['ontem', 'yesterday', 'iéstardei', 'I studied yesterday.', 'Eu estudei ontem.'],
    ['amigo', 'friend', 'frénd', 'You are my friend.', 'Você é meu amigo.'],
    ['família', 'family', 'fâmili', 'I love my family.', 'Eu amo minha família.'],
    ['amor', 'love', 'lâv', 'Love is beautiful.', 'O amor é bonito.'],
    ['casa', 'house', 'ráus', 'My house is small.', 'Minha casa é pequena.'],
    ['trabalho', 'work', 'uórk', 'I love my work.', 'Eu amo meu trabalho.'],
    ['escola', 'school', 'skúl', 'The school is near.', 'A escola fica perto.'],
    ['cachorro', 'dog', 'dóg', 'The dog is happy.', 'O cachorro está feliz.'],
    ['gato', 'cat', 'két', 'My cat sleeps a lot.', 'Meu gato dorme muito.'],
    ['café', 'coffee', 'kófi', 'I drink coffee in the morning.', 'Eu bebo café de manhã.'],
    ['dinheiro', 'money', 'mâni', 'I need money.', 'Eu preciso de dinheiro.'],
    ['tempo', 'time', 'táim', 'What time is it?', 'Que horas são?'],
    ['socorro', 'help', 'rélp', 'Help me, please!', 'Socorro, por favor!'],
    ['bonito', 'beautiful', 'biútiful', 'What a beautiful view!', 'Que vista bonita!'],
    ['grande', 'big', 'bíg', 'The city is big.', 'A cidade é grande.'],
    ['pequeno', 'small', 'smól', 'The room is small.', 'O quarto é pequeno.'],
    ['bom', 'good', 'gud', 'This is good.', 'Isto é bom.'],
    ['ruim', 'bad', 'béd', 'The weather is bad.', 'O tempo está ruim.'],
    ['rápido', 'fast', 'fést', 'The car is fast.', 'O carro é rápido.'],
    ['devagar', 'slow', 'slôu', 'Speak slow, please.', 'Fale devagar, por favor.'],
    ['eu te amo', 'I love you', 'ái lâv iú', 'I love you, mom!', 'Eu te amo, mãe!'],
    ['até logo', 'see you later', 'sí iú lêiter', 'See you later, friend!', 'Até logo, amigo!'],
    ['boa tarde', 'good afternoon', 'gud éfternun', 'Good afternoon, everyone!', 'Boa tarde a todos!'],
    ['boa noite', 'good night', 'gud náit', 'Good night, sleep well.', 'Boa noite, durma bem.'],
    ['bem-vindo', 'welcome', 'uélkam', 'Welcome to Brazil!', 'Bem-vindo ao Brasil!'],
    ['parabéns', 'congratulations', 'kóngratuliêishons', 'Congratulations on your job!', 'Parabéns pelo seu trabalho!'],
    ['saúde', 'cheers', 'tchíers', 'Cheers to our friendship!', 'Saúde à nossa amizade!']
  ],
  es: [
    ['sim', 'sí', 'si', 'Sí, por favor.', 'Sim, por favor.'],
    ['não', 'no', 'no', 'No, gracias.', 'Não, obrigado.'],
    ['por favor', 'por favor', 'por fabór', 'Ayuda, por favor.', 'Ajuda, por favor.'],
    ['desculpe', 'perdón', 'perdón', 'Perdón, llego tarde.', 'Desculpe, cheguei tarde.'],
    ['com licença', 'disculpe', 'diskúlpe', 'Disculpe, ¿dónde está la estación?', 'Com licença, onde fica a estação?'],
    ['hoje', 'hoy', 'ói', 'Hoy es lunes.', 'Hoje é segunda-feira.'],
    ['amanhã', 'mañana', 'manhãna', '¡Hasta mañana!', 'Até amanhã!'],
    ['ontem', 'ayer', 'aiér', 'Estudié ayer.', 'Eu estudei ontem.'],
    ['amigo', 'amigo', 'amígo', 'Eres mi amigo.', 'Você é meu amigo.'],
    ['família', 'familia', 'família', 'Amo a mi familia.', 'Eu amo minha família.'],
    ['amor', 'amor', 'amór', 'El amor es hermoso.', 'O amor é bonito.'],
    ['casa', 'casa', 'kása', 'Mi casa es pequeña.', 'Minha casa é pequena.'],
    ['trabalho', 'trabajo', 'trabáho', 'Me gusta mi trabajo.', 'Eu gosto do meu trabalho.'],
    ['escola', 'escuela', 'eskuela', 'La escuela está cerca.', 'A escola fica perto.'],
    ['cachorro', 'perro', 'pérro', 'El perro es feliz.', 'O cachorro é feliz.'],
    ['gato', 'gato', 'gáto', 'Mi gato duerme mucho.', 'Meu gato dorme muito.'],
    ['café', 'café', 'kafé', 'Bebo café por la mañana.', 'Bebo café de manhã.'],
    ['dinheiro', 'dinero', 'dinéro', 'Necesito dinero.', 'Eu preciso de dinheiro.'],
    ['tempo', 'tiempo', 'tiémpo', '¿Qué tiempo hace?', 'Que tempo faz?'],
    ['socorro', 'ayuda', 'aiúda', '¡Ayuda, por favor!', 'Socorro, por favor!'],
    ['bonito', 'hermoso', 'ermóso', '¡Qué vista tan hermosa!', 'Que vista bonita!'],
    ['grande', 'grande', 'gránde', 'La ciudad es grande.', 'A cidade é grande.'],
    ['pequeno', 'pequeño', 'pekênho', 'La habitación es pequeña.', 'O quarto é pequeno.'],
    ['bom', 'bueno', 'buêno', 'Esto es bueno.', 'Isto é bom.'],
    ['ruim', 'malo', 'málo', 'El clima está malo.', 'O tempo está ruim.'],
    ['rápido', 'rápido', 'rápido', 'El coche es rápido.', 'O carro é rápido.'],
    ['devagar', 'despacio', 'despásio', 'Habla despacio, por favor.', 'Fale devagar, por favor.'],
    ['eu te amo', 'te quiero', 'te kiéro', '¡Te quiero, mamá!', 'Eu te amo, mãe!'],
    ['até logo', 'hasta luego', 'ásta luêgo', '¡Hasta luego, amigo!', 'Até logo, amigo!'],
    ['boa tarde', 'buenas tardes', 'buênas tárdas', '¡Buenas tardes a todos!', 'Boa tarde a todos!'],
    ['boa noite', 'buenas noches', 'buênas nótches', 'Buenas noches, duerme bien.', 'Boa noite, durma bem.'],
    ['bem-vindo', 'bienvenido', 'bienvenído', '¡Bienvenido a Brasil!', 'Bem-vindo ao Brasil!'],
    ['parabéns', 'felicidades', 'felisidádes', '¡Felicidades por tu trabajo!', 'Parabéns pelo seu trabalho!'],
    ['saúde', 'salud', 'salúd', '¡Salud, amigo!', 'Saúde, amigo!']
  ]
};

/* Conquistas */
const ACHIEVEMENTS = [
  { id: 'first_lesson', icon: '🐣', title: 'Primeiro voo', desc: 'Conclua seu primeiro desafio', goal: s => s.stats.lessonsDone >= 1, p: s => `${Math.min(s.stats.lessonsDone, 1)}/1` },
  { id: 'five_lessons', icon: '🪶', title: 'Asas abertas', desc: 'Conclua 5 desafios', goal: s => s.stats.lessonsDone >= 5, p: s => `${Math.min(s.stats.lessonsDone, 5)}/5` },
  { id: 'twelve_lessons', icon: '🦅', title: 'Voo alto', desc: 'Conclua 12 desafios', goal: s => s.stats.lessonsDone >= 12, p: s => `${Math.min(s.stats.lessonsDone, 12)}/12` },
  { id: 'first_test', icon: '🎓', title: 'Nível destravado', desc: 'Passe em uma Prova de Nível', goal: s => s.stats.testsPassed >= 1, p: s => `${Math.min(s.stats.testsPassed, 1)}/1` },
  { id: 'three_tests', icon: '🏆', title: 'Colecionador de provas', desc: 'Passe em 3 Provas de Nível', goal: s => s.stats.testsPassed >= 3, p: s => `${Math.min(s.stats.testsPassed, 3)}/3` },
  { id: 'poliglota', icon: '🌎', title: 'Poliglota', desc: 'Complete o nível Avançado de um idioma', goal: s => passedTest(s, 'en', 'avancado') || passedTest(s, 'es', 'avancado'), p: s => (passedTest(s, 'en', 'avancado') || passedTest(s, 'es', 'avancado')) ? '1/1' : '0/1' },
  { id: 'lenda', icon: '👑', title: 'Lenda do Rasta', desc: 'Conclua os 6 cursos', goal: s => ['en', 'es'].every(c => ['basico', 'medio', 'avancado'].every(l => passedTest(s, c, l))), p: s => `${['en', 'es'].reduce((a, c) => a + LEVELS.filter(l => passedTest(s, c, l.id)).length, 0)}/6` },
  { id: 'voice', icon: '🎤', title: 'Voz de ouro', desc: 'Acerte 10 pronúncias com nota alta', goal: s => s.stats.greatSpeaks >= 10, p: s => `${Math.min(s.stats.greatSpeaks, 10)}/10` },
  { id: 'streak3', icon: '🔥', title: 'Pegando o ritmo', desc: 'Pratique por 3 dias seguidos', goal: s => currentStreak(s) >= 3, p: s => `${Math.min(currentStreak(s), 3)}/3` },
  { id: 'streak7', icon: '☀️', title: 'Semana completa', desc: 'Pratique por 7 dias seguidos', goal: s => currentStreak(s) >= 7, p: s => `${Math.min(currentStreak(s), 7)}/7` },
  { id: 'xp500', icon: '⭐', title: 'Colecionador de XP', desc: 'Acumule 500 XP', goal: s => s.xp >= 500, p: s => `${Math.min(s.xp, 500)}/500` },
  { id: 'xp2000', icon: '💫', title: 'Estrela do Rasta', desc: 'Acumule 2.000 XP', goal: s => s.xp >= 2000, p: s => `${Math.min(s.xp, 2000)}/2000` }
];

/* Dicas de estudo exibidas no chat */
const STUDY_TIPS = {
  en: [
    'Não traduza palavra por palavra: aprenda blocos como "How old are you?" inteiros.',
    'Ouça o áudio e repita em voz alta. Seu ouvido aprende junto com a boca!',
    'Errar faz parte: cada tentativa de fala melhora sua pronúncia.'
  ],
  es: [
    'Espanhol tem muitos "falsos amigos": "trabajo" é trabalho, mas "embarazada" é grávida!',
    'Preste atenção nas sílabas tônicas: "trabajo" se fala tra-BÁ-ho.',
    'Ouça e repita em voz alta. O ritmo do espanhol é bem marcado!'
  ]
};
