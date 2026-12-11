export type Track = 'teacher' | 'a1' | 'hotel'
export type Lesson = {
  id: string; track: Track; title: string; german: string; summary: string; guide: string;
  clusters: string[]; minutes: number; pages?: string; tool?: string
}

const teacher: Omit<Lesson, 'id' | 'track' | 'minutes'>[] = [
  {title:'Cumprimentos e despedidas',german:'Hallo!',summary:'Cumprimenta e despede-te em situações formais e informais.',guide:'Usa Hallo com conhecidos. Guten Tag é uma opção cortês durante o dia. Guten Abend serve para cumprimentar à noite e Gute Nacht para despedir antes de dormir.',clusters:['cumprimentos']},
  {title:'Apresentação pessoal',german:'Ich heiße Tatiana',summary:'Diz quem és, de onde vens e que línguas falas.',guide:'Usa ich heiße para o nome, ich komme aus para a origem e ich wohne in para a cidade onde moras. Numa primeira conversa formal, trata a outra pessoa por Sie.',clusters:['apresentação','contactos'],tool:'profile'},
  {title:'Expressões de aula',german:'Die Kurssprache',summary:'Pede à professora que repita e compreende as instruções de aula.',guide:'Bitte torna o pedido cortês. A expressão noch einmal significa «mais uma vez». Procura perceber primeiro o verbo da instrução.',clusters:['aula']},
  {title:'Alfabeto e pronúncia',german:'Das Alphabet',summary:'Ouve os sons do alemão e aprende a soletrar.',guide:'O nome da letra e o som na palavra podem ser diferentes. Em Wasser, o W soa como o v português. Em Vater, o V soa como f. Usa o modelo de áudio para comparar.',clusters:['sons','alfabeto'],tool:'sounds'},
  {title:'Números',german:'Die Zahlen',summary:'Do zero a um milhão, com preços, quantidades e contactos.',guide:'Entre 21 e 99, diz a unidade antes da dezena. Einundzwanzig é literalmente «um e vinte». Em telefonemas, lê os algarismos um a um para facilitar.',clusters:['números','medidas'],tool:'numbers'},
  {title:'Horas',german:'Die Uhrzeit',summary:'Lê horários e diz as horas de maneira formal ou informal.',guide:'A forma formal usa o relógio de 24 horas. Na conversa, halb neun é «oito e meia», porque remete para a hora seguinte. Nas marcações, usa um antes das horas.',clusters:['horas','rotina'],tool:'clock'},
  {title:'Dias da semana',german:'Die Wochentage',summary:'Fala sobre ontem, hoje, amanhã e o fim de semana.',guide:'Diz am Montag para «na segunda-feira» e montags para «às segundas-feiras». Os dias da semana, como substantivos, começam por maiúscula.',clusters:['dias'],tool:'calendar'},
  {title:'Meses e datas',german:'Monate und Termine',summary:'Marca encontros e diz quando fazes anos.',guide:'Quando indicas uma data, usa am e o ordinal com -en, como am dritten Mai. Na escrita, o ponto marca a ordem, por exemplo 3. Mai.',clusters:['meses','datas'],tool:'calendar'},
  {title:'Estações e meteorologia',german:'Jahreszeiten und Wetter',summary:'Fala de estações, temperaturas e do estado do tempo.',guide:'Usa es em Es regnet e Es ist kalt. Diz im Sommer para «no verão». Ouve o nome do fenómeno e depois descreve o tempo numa frase.',clusters:['estações','tempo'],tool:'weather'},
  {title:'Partes do dia',german:'Die Tageszeiten',summary:'Diz o que fazes de manhã, à tarde e à noite.',guide:'Am Morgen significa «de manhã», num contexto concreto. Morgens significa habitualmente «de manhã». Para «durante a noite», diz in der Nacht.',clusters:['dia','rotina']},
  {title:'Países, nacionalidades e línguas',german:'Länder und Sprachen',summary:'Diz de onde vens e reconhece línguas e nacionalidades.',guide:'Aus pede dativo. Muitos nomes de países aparecem sem artigo. Para a Suíça, diz aus der Schweiz. Para os Países Baixos e os EUA, diz aus den Niederlanden e aus den USA.',clusters:['países','línguas'],tool:'countries'},
  {title:'Conhecer a Alemanha',german:'Deutschland entdecken',summary:'Explora os 16 estados federados e os países vizinhos.',guide:'A capital federal é Berlim. Bremen, Hamburg e Berlin são cidades-estado. A costa alemã dá para o Mar do Norte e para o Mar Báltico.',clusters:['geografia'],tool:'germany'},
]

const a1: Omit<Lesson, 'track' | 'minutes'>[] = [
  {id:'a1-1',title:'Cumprimentos e apresentações',german:'Hallo!',summary:'Saudar, apresentar-se, perguntar a origem e soletrar.',guide:'Numa frase declarativa simples, o verbo conjugado ocupa a segunda posição. Ich heiße Anna. Em Wie heißen Sie?, a palavra interrogativa vem primeiro.',clusters:['cumprimentos','apresentação','alfabeto','países'],pages:'8–17 / 150–155'},
  {id:'a1-2',title:'Como estás?',german:'Wie geht’s?',summary:'Pergunta como alguém está e aprende a dizer como te sentes.',guide:'Com alguém que tratas por tu, pergunta «Wie geht es dir?». Num contexto formal, usa «Wie geht es Ihnen?». Podes responder «Mir geht es gut» (estou bem), «Es geht» (vai-se andando) ou «Mir geht es nicht so gut» (não estou lá muito bem).',clusters:['bem-estar'],pages:'18–27 / 156–161'},
  {id:'a1-3',title:'Quanto custa?',german:'Was kostet das?',summary:'Preços, compras, artigos e números até um milhão.',guide:'Aprende cada substantivo com o artigo. Para perguntar o preço de uma coisa, usa Was kostet das? Para várias coisas, usa Was kosten die …?',clusters:['compras','objetos','números'],pages:'28–37 / 162–166'},
  {id:'a1-4',title:'Que horas são?',german:'Wie spät ist es?',summary:'Horas, rotina, dias da semana e compromissos.',guide:'Se começas pelo tempo, o sujeito passa para depois do verbo. Am Montag arbeite ich. Num verbo separável, a partícula vai para o fim. Ich stehe um sieben auf.',clusters:['horas','rotina','dias'],pages:'42–51 / 168–173',tool:'clock'},
  {id:'a1-5',title:'À mesa e nas compras',german:'Was darf’s sein?',summary:'Alimentação, quantidades, refeições e receitas.',guide:'Ich möchte é uma maneira cortês de pedir. Usa ein Kilo Äpfel para uma quantidade e keinen Kaffee para negar um substantivo masculino no acusativo.',clusters:['alimentação','medidas','compras'],pages:'52–61 / 174–179'},
  {id:'a1-6',title:'Família e aniversários',german:'Familienleben',summary:'Família, datas, estações e primeiras frases no passado.',guide:'Mein Vater e meine Mutter mostram a diferença dos possessivos. Ich war… e ich hatte… são as formas simples mais úteis do passado de sein e haben.',clusters:['família','datas','meses','estações','passado'],pages:'62–71 / 180–185',tool:'calendar'},
  {id:'a1-7',title:'Chegar e orientar-se',german:'Willkommen in Berlin',summary:'Transportes, direções e chegada ao local de trabalho.',guide:'Wo indica localização. Wohin indica destino. Mit pede dativo, como em mit dem Bus. Em frases de instrução formais, usa Gehen Sie …',clusters:['viagem','orientação','trabalho'],pages:'78–87 / 190–195'},
  {id:'a1-8',title:'Casa e mobiliário',german:'Zimmer, Küche, Bad',summary:'Descreve uma casa e compreende anúncios de arrendamento.',guide:'Com preposições como in, uma localização usa dativo (in der Küche). Um destino usa acusativo (in die Küche). Há preposições que pedem sempre um caso próprio.',clusters:['casa','objetos'],pages:'88–97 / 196–201'},
  {id:'a1-9',title:'O que aconteceu?',german:'Was ist passiert?',summary:'Descreve acontecimentos, viagens e experiências passadas.',guide:'Para muitas ações, usa haben + particípio. Para deslocações como fahren, usa frequentemente sein + particípio. Ich bin nach Berlin gefahren.',clusters:['passado','viagem'],pages:'98–107 / 202–207'},
  {id:'a1-10',title:'Vida profissional',german:'Ich arbeite bei …',summary:'Profissões, horários, tarefas e contactos profissionais.',guide:'Bei pede dativo. Com können, müssen ou wollen, põe o segundo verbo no infinitivo no fim. Ich muss heute arbeiten.',clusters:['trabalho','contactos','rotina'],pages:'114–123 / 212–217'},
  {id:'a1-11',title:'Saúde e bem-estar',german:'Gesund und fit',summary:'Corpo, sintomas, consultas e farmácia.',guide:'Usa Ich habe … para descrever um sintoma. Com uma parte do corpo singular, podes dizer Mein Kopf tut weh. Para instruções formais, usa Nehmen Sie …',clusters:['saúde','bem-estar'],pages:'124–133 / 218–223'},
  {id:'a1-12',title:'Viagens e alojamento',german:'Schönes Wochenende!',summary:'Reservas, meteorologia e informações turísticas.',guide:'Para pedir uma reserva, diz Ich möchte ein Zimmer reservieren. Compara übernachten (pernoitar) com bleiben (ficar). Para uma recomendação cortês, usa Sie können …',clusters:['viagem','reservas','tempo','orientação'],pages:'134–143 / 224–229'},
]

const hotel: Omit<Lesson, 'id' | 'track' | 'minutes'>[] = [
  {title:'Receção e check-in',german:'An der Rezeption',summary:'Recebe um hóspede, confirma a reserva e entrega o cartão do quarto.',guide:'No atendimento usa Sie, Ihnen e Ihren, com maiúscula. Começa por cumprimentar e faz uma pergunta de cada vez.',clusters:['receção','reservas']},
  {title:'Reservas e quartos',german:'Ein Zimmer reservieren',summary:'Explica os tipos de quartos, confirma datas e comunica preços.',guide:'Für pede acusativo. Für zwei Nächte é «por duas noites». Pro Nacht é «por noite». Confirma em voz alta as datas de chegada e partida.',clusters:['reservas','quartos']},
  {title:'Pequeno-almoço e serviços',german:'Frühstück und Service',summary:'Dá horários e informações sobre limpeza, lavandaria e serviços.',guide:'Von … bis … dá o intervalo de tempo. Usa ab para a hora de início e bis para o limite. Em resposta a um pedido, Gerne! transmite disponibilidade.',clusters:['serviços','quartos']},
  {title:'Pedidos e reclamações',german:'Wünsche und Beschwerden',summary:'Compreende o problema do hóspede e propõe uma solução.',guide:'Começa por reconhecer o problema com Das tut mir leid. Diz o que vais fazer com Ich kümmere mich darum.',clusters:['reclamações','serviços']},
  {title:'Check-out e pagamentos',german:'Abreise und Zahlung',summary:'Apresenta a fatura, pergunta como prefere pagar e despede-te.',guide:'Mit Karte e bar são as formas habituais para «com cartão» e «em dinheiro». Com Möchten Sie …? podes oferecer uma escolha de forma natural.',clusters:['pagamentos','receção']},
  {title:'Turismo, acessibilidade e urgências',german:'Information und Hilfe',summary:'Dá indicações, confirma acessos e pede ajuda numa urgência.',guide:'Diz stufenlos para «sem degraus». Para indicar a saída de emergência ou o elevador, usa geradeaus, links e rechts em frases curtas.',clusters:['acesso','orientação']},
]

export const lessons: Lesson[] = [
  ...teacher.map((lesson, i): Lesson => ({...lesson,id:`t${i + 1}`,track:'teacher',minutes:i === 0 ? 8 : 10})),
  ...a1.map((lesson): Lesson => ({...lesson,track:'a1',minutes:15})),
  ...hotel.map((lesson,i): Lesson => ({...lesson,id:`h${i + 1}`,track:'hotel',minutes:10})),
]
export const revisions = [
  {label:'Cumprimentos, contactos e compras',ids:['a1-1','a1-2','a1-3'],review:38,test:167},
  {label:'Horas, alimentação e família',ids:['a1-4','a1-5','a1-6'],review:72,test:186},
  {label:'Orientação, habitação e passado',ids:['a1-7','a1-8','a1-9'],review:108,test:208},
  {label:'Trabalho, saúde e viagens',ids:['a1-10','a1-11','a1-12'],review:144,test:230},
]
export const trackNames = {teacher:'Matéria da professora',a1:'Curso completo A1',hotel:'Alemão para hotelaria'}
