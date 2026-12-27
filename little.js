// A little something under today's three: a riddle one day, a fact the next, then a "would you rather". The same for everyone.
// It takes ten seconds and earns nothing, on purpose. Facts go by the month, so they suit the season. Check each one at a source.
// A year of them is here. The day's number picks one, so adding to a list changes which day has what, and that's fine.
(function () {
  "use strict";
  // A riddle, then its answer.
  var RIDDLES = [
    ["What has a neck but no head?", "A bottle"],
    ["What gets wetter the more it dries?", "A towel"],
    ["What can go around the world and never leave its corner?", "A postage stamp"],
    ["What do you have to break before you can use it?", "An egg"],
    ["What has plenty of teeth but never bites?", "A comb"],
    ["What goes up and never comes back down?", "Your age"],
    ["What has hands but can’t clap?", "A clock"],
    ["What has cities but no houses, forests but no trees, and rivers but no water?", "A map"],
    ["What gets bigger the more you take away?", "A hole"],
    ["What kind of coat is best put on wet?", "A coat of paint"],
    ["The more of them you take, the more you leave behind. What are they?", "Footsteps"],
    ["What has one eye but can’t see?", "A needle"],
    ["What has ears but can’t hear?", "A cornfield"],
    ["What can you catch but never throw?", "A cold"],
    ["What belongs to you, but other people use it more?", "Your name"],
    ["What kind of band never plays music?", "A rubber band"],
    ["What can fill a whole room and take up no space?", "Light"],
    ["What has a bed but never sleeps, and a mouth but never eats?", "A river"],
    ["What has a head and a tail but no body?", "A coin"],
    ["What comes once in a minute, twice in a moment, but never in a thousand years?", "The letter M"],
    ["What kind of room has no doors and no windows?", "A mushroom"],
    ["What starts with T, ends with T, and has T in it?", "A teapot"],
    ["What starts with E, ends with E, and often has just one letter in it?", "An envelope"],
    ["What has bark but no bite, and rings but no fingers?", "A tree"],
    ["What runs all around the yard without moving?", "A fence"],
    ["What goes up and down all day without moving?", "The stairs"],
    ["What building has the most stories?", "The library"],
    ["What is full of holes but still holds water?", "A sponge"],
    ["What kind of tree can you hold in your hand?", "A palm"],
    ["What is light as a feather, yet nobody can hold it for long?", "Your breath"],
    ["What disappears as soon as you say its name?", "Silence"],
    ["What can you give to someone and still have to keep?", "Your word"],
    ["What goes over hills and through towns but never moves?", "A road"],
    ["What has four wheels and flies?", "A garbage truck"],
    ["What do you buy for dinner but never eat?", "A plate"],
    ["What gets taken but never goes missing?", "A photograph"],
    ["What kind of ship has no captain and never sinks?", "A friendship"],
    ["What has leaves but no branches, and a spine but no bones?", "A book"],
    ["What is always coming but never arrives?", "Tomorrow"],
    ["What falls all winter and never gets hurt?", "Snow"],
    ["What can you serve but never eat?", "A tennis ball"],
    ["What has thirteen hearts but isn’t alive?", "A deck of cards"],
    ["What gets whiter the dirtier it is?", "A chalkboard"],
    ["What has a ring but no finger to put it on?", "A telephone"],
    ["What tastes better than it smells?", "Your tongue"],
    ["What never asks a question but gets answered all day?", "A doorbell"],
    ["What walks on four legs, then on two, then on three?", "A person. First a baby, then a grown-up, then someone with a cane"],
    ["What has three feet but can’t walk?", "A yardstick"],
    ["What stands up straight until it has a hot bath?", "Spaghetti"],
    ["What two things can you never eat for breakfast?", "Lunch and dinner"],
    ["Which month has 28 days?", "All of them"],
    ["What stays in its bed all day and only gets up to grow?", "A flower"],
    ["What lets you look right through a wall?", "A window"],
    ["What can be cracked, made, told and played?", "A joke"],
    ["What has a tongue but can’t talk?", "A shoe"],
    ["What has branches but no leaves, no trunk and no fruit?", "A bank"],
    ["What gets shorter as it gets older?", "A candle"],
    ["What goes up when the rain comes down?", "An umbrella"],
    ["What has eyes but can’t see?", "A potato"],
    ["What has a heart that doesn’t beat?", "An artichoke"],
    ["Can a frog jump higher than a house?", "Yes. A house can’t jump"],
    ["What question can you never truly answer with a yes?", "Are you asleep?"],
    ["Which letter of the alphabet has the most water?", "The C"],
    ["Where does Friday come before Thursday?", "In the dictionary"],
    ["What follows you all day and leaves when it gets dark?", "Your shadow"],
    ["What is at the end of a rainbow?", "The letter W"],
    ["What do you throw out when you need it, and take in when you don’t?", "An anchor"],
    ["What has rows of teeth and opens up when you get undressed?", "A zipper"],
    ["What has four fingers and a thumb but no bones?", "A glove"],
    ["What kind of cup can’t hold water?", "A cupcake"],
    ["What kind of key has a tail and loves bananas?", "A monkey"],
    ["What kind of dog never barks?", "A hot dog"],
    ["What always knows which way is north, but never goes there?", "A compass"],
    ["What carries its house everywhere and is never in a hurry?", "A snail"],
    ["What has arms, legs and a back, but no head?", "An armchair"],
    ["What can honk without a horn?", "A goose"],
    ["What is in the middle of nowhere?", "The letter H"],
    ["What happens twice in a week and once in a year, but never in a day?", "The letter E"],
    ["Which word is spelled wrong in every dictionary?", "Wrong"],
    ["Which word looks the same upside down, in capital letters?", "SWIMS"],
    ["Why is “smiles” the longest word there is?", "There’s a mile between its first and last letters"],
    ["What gets turned all day but never gets dizzy?", "A doorknob"],
    ["What goes all over the house, then sleeps in a corner?", "A broom"],
    ["What has a long tail and flies, but only on a string?", "A kite"],
    ["What is in the middle of both March and April?", "The letter R"],
    ["Which two words have thousands of letters in them?", "Post office"],
    ["What comes down but never goes up?", "Rain"],
    ["What has everyone’s face but none of its own?", "A mirror"],
    ["What can clap without any hands?", "Thunder"],
    ["What can cry without eyes and fly without wings?", "A cloud"],
    ["Which bird can lift the most?", "A crane"],
    ["What is orange and sounds like a parrot?", "A carrot"],
    ["What falls but never breaks, and what breaks but never falls?", "Night falls, and day breaks"],
    ["What kind of nut has a hole in it and no shell?", "A doughnut"],
    ["What kind of bow can nobody tie?", "A rainbow"],
    ["What kind of pool is no good for swimming?", "A carpool"],
    ["What kind of house weighs the least?", "A lighthouse"],
    ["What kind of jam can’t you spread on toast?", "A traffic jam"],
    ["What kind of table has no legs?", "A multiplication table"],
    ["What kind of corn has a tail and four hooves?", "A unicorn"],
    ["Which fruit is never lonely?", "A pear"],
    ["Which flowers are right under your nose?", "Tulips"],
    ["What has a hood but never wears it?", "A car"],
    ["Who is always asking who?", "An owl"],
    ["What is the quietest sport?", "Bowling. You can hear a pin drop"],
    ["Where can you find a diamond big enough to run around?", "At a baseball game"],
    ["What has a roof but no walls, and isn’t a building?", "Your mouth"],
    ["What has a crown but no kingdom?", "A tooth"],
    ["What can you make that nobody can see?", "Noise"],
    ["What can you give away all day and never run out of?", "Smiles"],
    ["What grows when it’s fed but dies when it drinks?", "A fire"],
    ["What grows upside down, and only in the cold?", "An icicle"],
    ["What travels all day on its head?", "A nail in a horseshoe"],
    ["What is bought by the yard and worn by the foot?", "Carpet"],
    ["What stays hot even in the refrigerator?", "A chili pepper"],
    ["What has a neck and two arms but no hands?", "A sweater"],
    ["What can you draw without a pencil?", "The curtains"],
    ["How many sides does a circle have?", "Two, the inside and the outside"],
    ["Which part of a pot will never fit inside it?", "Its lid"],
    ["What can you break without touching it?", "A promise"],
    ["Cut the number 8 in half across the middle. What do you get?", "Two zeros"],
    ["How far can you walk into a forest?", "Halfway. After that, you’re walking out"],
    ["There are three apples and you take away two. How many do you have?", "Two, the ones you took"],
    ["You pass the runner in second place. What place are you in?", "Second"],
    ["What has six faces and twenty-one eyes?", "A die"],
    ["What do you lose every time you stand up?", "Your lap"]
  ];
  // The two to choose from, each finishing "Would you rather".
  var RATHERS = [
    ["spend a week in a snowy cabin", "spend a week in a cottage by the sea"],
    ["talk with birds", "talk with dogs"],
    ["live in a treehouse", "live on a houseboat"],
    ["have breakfast for dinner", "have dessert for breakfast"],
    ["have a garden that weeds itself", "have a kitchen that cleans itself"],
    ["visit a hundred years ago", "visit a hundred years from now"],
    ["have it be spring all year", "have it be fall all year"],
    ["play the piano beautifully", "sing beautifully"],
    ["always find a parking spot", "always pick the fastest line"],
    ["fly like an owl", "swim like a dolphin"],
    ["have a pet penguin for a day", "have a pet elephant for a day"],
    ["read a good book by the fire", "see a good movie under the stars"],
    ["eat only soup for a week", "eat only sandwiches for a week"],
    ["speak every language", "play every instrument"],
    ["wake up to a rooster", "wake up to a marching band"],
    ["sleep in a castle", "sleep in a lighthouse"],
    ["bake the best pies in town", "grow the best tomatoes in town"],
    ["be a famous painter", "be a famous baker"],
    ["meet your great-grandparents when they were young", "meet your great-grandchildren"],
    ["ride in a hot-air balloon", "ride in a submarine"],
    ["always have fresh flowers", "always have fresh bread"],
    ["be ten minutes early to everything", "never have to be anywhere"],
    ["have a robot that cooks", "have a robot that folds laundry"],
    ["live by a lake", "live on a mountain"],
    ["see the northern lights", "see a coral reef"],
    ["win a year of ice cream", "win a year of coffee"],
    ["have a talking cat", "have a dog that can drive"],
    ["give up cheese", "give up chocolate"],
    ["take a train across the country", "take a ship across the ocean"],
    ["be able to stop time", "be able to fly"],
    ["have a secret garden", "have a secret library"],
    ["dance in the rain", "build a snowman"],
    ["know how every movie ends", "never know what day it is"],
    ["be the funniest one in the room", "be the kindest one in the room"],
    ["picnic in a meadow", "picnic on a beach"],
    ["have a nose that lights up", "have ears that wiggle"],
    ["always be a little too warm", "always be a little too cold"],
    ["find a letter from the past", "get a letter from the future"],
    ["eat pizza every day", "never eat pizza again"],
    ["be a bear asleep all winter", "be a goose off to the south"],
    ["have a slide instead of stairs", "have a hammock instead of a bed"],
    ["get up with the sun", "stay up with the stars"],
    ["only whisper for a day", "only sing for a day"],
    ["have a hummingbird for a friend", "have a whale for a friend"],
    ["be great at crosswords", "be great at card games"],
    ["have a house full of plants", "have a house full of books"],
    ["walk on the moon", "walk along the bottom of the sea"],
    ["be on a cooking show", "be on a quiz show"],
    ["have summer nights all year", "have crisp mornings all year"],
    ["eat something new every day", "eat your favorite meal every day"],
    ["drive an old fire truck", "steer an old steam train"],
    ["have hair that changes with your mood", "have shoes that change with the weather"],
    ["be as small as a mouse for a day", "be as tall as a giraffe for a day"],
    ["never fold laundry again", "never wash dishes again"],
    ["have rain only at night", "have snow only on weekends"],
    ["send a postcard every day", "get a postcard every day"],
    ["have a tree that grows pancakes", "have a creek that runs with lemonade"],
    ["get one long hug", "get one long nap"],
    ["sail around the world", "bike across the country"],
    ["remember every dream", "remember every name"],
    ["have a porch swing", "have a window seat"],
    ["eat popcorn with chopsticks", "eat soup with a fork"],
    ["be a bee for a day", "be a butterfly for a day"],
    ["ride a camel", "ride an ostrich"],
    ["sit by a campfire", "sit by a waterfall"],
    ["live next to a bakery", "live next to a bookstore"],
    ["have a personal chef", "have a personal gardener"],
    ["solve a great mystery", "find a buried treasure"],
    ["write a book", "star in a play"],
    ["wear pajamas everywhere", "wear a fancy hat everywhere"],
    ["have an extra hour every morning", "have an extra hour every night"],
    ["be able to talk to plants", "be able to talk to the weather"],
    ["get lost in a corn maze", "get lost in a museum"],
    ["go back to third grade for a day", "skip ahead to retirement for a day"],
    ["have pockets that never fill up", "have a cup that never runs out"],
    ["always hit green lights", "always have a seat by the window"],
    ["have a tail like a cat", "have wings like a chicken"],
    ["live in a gingerbread house", "live in a giant pumpkin"],
    ["be a lighthouse keeper", "be a park ranger"],
    ["taste every kind of cheese", "taste every kind of pie"],
    ["hear a symphony up close", "see a ballet up close"],
    ["know what your pet is thinking", "have your pet know what you’re thinking"],
    ["wear socks on your hands all day", "wear mittens on your feet all day"],
    ["watch the sun come up", "watch the sun go down"],
    ["have a snowball fight", "have a water balloon fight"],
    ["have a pen that never runs dry", "have scissors that never get lost"],
    ["make everyone laugh", "make everyone feel at home"],
    ["live where it always snows", "live where it never rains"],
    ["have dinner with an inventor", "have dinner with an astronaut"],
    ["be the world’s best whistler", "be the world’s best juggler"],
    ["sleep under the stars", "sleep in a big feather bed"],
    ["be in a parade", "watch it from the front row"],
    ["ride a roller coaster", "ride a merry-go-round"],
    ["keep bees", "keep chickens"],
    ["have a birthday twice a year", "have two Thanksgivings a year"],
    ["travel by magic carpet", "travel by giant bird"],
    ["always know what time it is", "always know where your keys are"],
    ["have toast that never burns", "have ice cream that never melts"],
    ["see dinosaurs from a safe distance", "see a pirate ship from a safe distance"],
    ["eat dessert first", "eat dessert twice"],
    ["be best friends with a dragon", "be next-door neighbors with a wizard"],
    ["cook with your grandmother", "go fishing with your grandfather"],
    ["have a quiet weekend at home", "have a big weekend away"],
    ["live in a tiny house", "live in a house on wheels"],
    ["have a coat made of clouds", "have a hat made of stars"],
    ["be able to breathe underwater", "be able to walk up walls"],
    ["spend a day at the zoo", "spend a day at an aquarium"],
    ["tell the best stories", "give the best advice"],
    ["have hot chocolate by the window", "have iced tea on the porch"],
    ["get a new puppy", "get a new kitten"],
    ["have your own island", "have your own forest"],
    ["paint a mural", "plant an orchard"],
    ["never get a mosquito bite", "never step in a puddle"],
    ["have a clock that slows down fun days", "have a clock that hurries up dull ones"],
    ["always win at checkers", "always win at cards"],
    ["have a robin sing you awake", "have crickets sing you to sleep"],
    ["drive a snowplow", "drive an ice cream truck"],
    ["eat a whole lemon", "eat a whole raw onion"],
    ["be able to see in the dark", "be able to hear a pin drop a mile away"],
    ["visit every national park", "visit every state capital"],
    ["have a library card for the whole world", "have a train ticket for the whole world"],
    ["have a house that smells of cinnamon", "have a house that smells of pine"]
  ];
  // By month, January first. A drawing from pictures.js or holidays.js, then the fact. Each has about three days of its own, so the first is for the 1st to the 3rd.
  var FACTS = [
    [["door", "January is named for Janus, the Roman god of beginnings."],
     ["globe", "Earth is at its closest to the sun in early January. It’s about three million miles nearer than in July."],
     ["egg", "A father emperor penguin balances the egg on his feet for more than two months, until it hatches."],
     ["dove", "A chickadee hides its seeds one at a time, in separate places, and can remember them for four weeks."],
     ["camera", "A Vermont farmer named Wilson Bentley took the first photograph of a single snowflake in January 1885. He went on to take more than 5,000."],
     ["magnifier", "Under all that white, a polar bear’s skin is black, and its fur is clear."],
     ["bunny", "A snowshoe hare is brown in summer and turns white for the winter. Its big back feet keep it on top of the snow."],
     ["snowman", "Snow isn’t really white. It’s made of clear ice that scatters the light."],
     ["snowman", "Earmuffs were invented in 1873 by a boy of 15, Chester Greenwood of Farmington, Maine."],
     ["whale", "Sea otters have the thickest fur of any animal. They wrap themselves in kelp so they don’t drift off."],
     ["petal", "Marshmallows are named after a wildflower, the mallow, that grows in marshes."]],
    [["clock", "A groundhog’s heart slows to fewer than ten beats a minute while it sleeps through the winter."],
     ["moon", "February is the only month that can go by without a full moon. The next time is in 2037."],
     ["dove", "Both cardinals sing, not only the bright red one. In courtship, he feeds her seeds, beak to beak."],
     ["envelope", "One of the oldest valentines still around is a poem Charles, Duke of Orléans, wrote in the Tower of London in the 1400s."],
     ["heart", "The first candies with sayings printed on them were made in 1866. They weren’t shaped like hearts until 1901."],
     ["groups", "Each face on Mount Rushmore is 60 feet tall. About 400 people worked on them, for 14 years."],
     ["gingerbread", "Teddy bears are named for Theodore Roosevelt, who refused to shoot a bear that had been tied to a tree."],
     ["heart", "A gentoo penguin who likes someone brings them a nice stone for the nest."],
     ["domino", "Cocoa beans were once used as money. In Mexico in 1545, thirty of them would buy a small rabbit."],
     ["globe", "Gentoos are the fastest swimmers of all the penguins, at up to 22 miles an hour."]],
    [["calendar", "March is named for Mars, and it was once the first month of the Roman year."],
     ["bulb", "A flash of lightning can heat the air to about 54,000 degrees. And yes, it can strike the same place twice."],
     ["maple", "It takes 20 to 50 gallons of sap to make one gallon of maple syrup."],
     ["balloon", "The very first kites were flown in China."],
     ["pie", "Pi Day began in 1988 at a science museum in San Francisco, with fruit pies for everyone."],
     ["shamrock", "Only about one clover in 5,000 has four leaves."],
     ["circle", "A rainbow is really a full circle. From a plane, you can sometimes see all of it."],
     ["petal", "The cherry trees in Washington, D.C., were a gift from the mayor of Tokyo in 1912. There were 3,020 of them."],
     ["egg", "Robin’s eggs are such a well-known blue that there’s a color named after them."],
     ["magnifier", "Earthworms have no eyes and no lungs. They breathe through their skin."],
     ["bouquet", "The daffodil is the national flower of Wales."]],
    [["tulip", "In 1637, one rare tulip bulb could cost more than ten times what a skilled worker earned in a year."],
     ["potion", "Frogs don’t need to sip. They take in water through their skin."],
     ["search", "The smell of rain on dry ground has a name. Two Australian researchers called it petrichor, in 1964."],
     ["tree", "The first Arbor Day was in Nebraska, on April 10, 1872. About a million trees went into the ground."],
     ["sunflower", "The name dandelion comes from the French for “lion’s tooth”, after its jagged leaves."],
     ["bunny", "A rabbit can see nearly all the way around itself, but not what’s right in front of its nose."],
     ["butterfly", "Butterflies taste with their feet."],
     ["egg", "Brown eggs and white eggs taste the same. The color depends on the kind of hen."],
     ["basket", "Most early carrots were purple, not orange."],
     ["petal", "Hummingbird eggs are about the size of a pea, the smallest of any bird."]],
    [["bee", "Honeybees dance to tell each other where the flowers are. The dance gives the direction and the distance."],
     ["potion", "Honey keeps. Sealed in its jar, it doesn’t spoil."],
     ["picture", "A giraffe’s tongue is about a foot and a half long, and it’s black."],
     ["bouquet", "The first Mother’s Day service was on May 10, 1908. Anna Jarvis sent white carnations."],
     ["heart", "An octopus has three hearts, and its blood is bluish."],
     ["domino", "An elephant can crack a peanut shell with its trunk and not break the peanut inside."],
     ["beds", "Bamboo is a kind of grass. Some of it can grow three feet in a single day."],
     ["magnifier", "Ladybugs are named after Mary, “Our Lady”."],
     ["pin", "The Golden Gate Bridge opened on May 27, 1937. Its color is called international orange, and it’s easy to see in fog."],
     ["moon", "A koala can sleep for up to 20 hours a day."],
     ["butterfly", "A grown luna moth has no mouth. It lives for about a week and never eats."]],
    [["petal", "A strawberry isn’t a berry. Each little seed on the outside is really a whole fruit."],
     ["bulb", "Fireflies are beetles. Early in June, in the Smoky Mountains, whole crowds of them flash together."],
     ["butterfly", "Long before the dinosaurs, a cousin of the dragonfly had wings more than two feet across."],
     ["heart", "Flamingos get their pink from what they eat. A group of them is called a flamboyance."],
     ["whale", "Every dolphin has a whistle of its own, a bit like a name. Friends call it by copying the tune."],
     ["tie", "The first Father’s Day was June 19, 1910, in Spokane, Washington. A daughter named Sonora Dodd thought of it."],
     ["calendar", "The first day of summer, around June 21, has more daylight than any other day of the year."],
     ["heart", "With seahorses, it’s the father who carries the eggs."],
     ["petal", "Daisy means “day’s eye”, because the flower opens in the morning and closes at night."],
     ["globe", "A sea turtle comes back to nest on the beach where she hatched."]],
    [["flag", "John Adams was sure we’d celebrate independence on July 2, the day Congress voted for it."],
     ["star", "Thomas Jefferson and John Adams died on the same day, July 4, 1826. It was the nation’s fiftieth birthday."],
     ["fireworks", "Fireworks began in China. Strontium makes the red ones, barium the green and copper the blue."],
     ["basket", "A watermelon is 91 percent water. To a botanist, it’s also a berry."],
     ["cane", "The Popsicle was the idea of an 11-year-old boy in Oakland, California, in 1905."],
     ["globe", "The Statue of Liberty was a reddish brown when it arrived, in 214 crates. By 1906 it had turned green."],
     ["moon", "On July 20, 1969, two people walked on the moon for about two and a half hours. They came back with more than 47 pounds of rocks."],
     ["star", "A starfish has a simple eye at the tip of each arm. Many can grow back an arm they’ve lost."],
     ["peaks", "On hot days, the top of the Eiffel Tower leans up to seven inches away from the sun."],
     ["whale", "The blue whale is the largest animal ever known. Its heart alone weighs about 400 pounds."],
     ["cane", "The ice cream cone caught on at the 1904 World’s Fair in St. Louis."]],
    [["sunflower", "Young sunflowers turn to follow the sun across the sky. Once they’re grown, they face east and stay there."],
     ["corn", "Popcorn pops because of steam. The water inside gets hot until the hull bursts."],
     ["globe", "A day on Venus is longer than its year."],
     ["star", "The Perseids, the shooting stars of August, are bits left behind by a comet called Swift-Tuttle."],
     ["question", "Peaches and nectarines are the same kind of fruit. One just has no fuzz."],
     ["clock", "Jupiter is the biggest planet, yet its whole day is less than ten hours long."],
     ["whale", "Jellyfish have been around for at least 500 million years, and they don’t have a brain."],
     ["circle", "Saturn is lighter than water, for its size. Its rings are mostly ice."],
     ["die", "A wombat’s droppings are shaped like cubes, so they don’t roll away."],
     ["search", "An elephant’s trunk has up to 150,000 little bundles of muscle in it."],
     ["detective", "Crows can remember people and tell them apart."]],
    [["nine", "September means the seventh month. It was, until January and February were added to the front of the calendar."],
     ["pencil", "There’s no lead in a pencil, and there never was. It’s graphite mixed with clay."],
     ["search", "A gray squirrel hides food in thousands of places each fall. If it thinks someone’s watching, it only pretends to."],
     ["basket", "There are more than 7,500 kinds of apples."],
     ["moon", "The harvest moon rises soon after sunset for several nights in a row. Farmers used its light to bring in their crops."],
     ["picture", "Crayola’s name comes from the French word for chalk. The first box of eight came out in 1903."],
     ["butterfly", "Monarch butterflies fly thousands of miles to spend the winter in Mexico. None of them makes the whole trip there and back."],
     ["tree", "There are some 475 kinds of oak, and white oaks can live for 600 years."],
     ["hat", "Johnny Appleseed was a real person. John Chapman was born on September 26, 1774, and he planted whole nurseries of apple trees."],
     ["letters", "Before there were rubber erasers, people rubbed out pencil marks with bread."]],
    [["calendar", "October means the eighth month. The Romans had it there, before January and February joined in."],
     ["maple", "The yellow in a fall leaf was there all summer. The green was just covering it up."],
     ["pumpkin", "A pumpkin grown in 2023 weighed 2,749 pounds. That’s well over a ton."],
     ["search", "Hedgehogs get their name from the hedges they live in, and from a snout like a pig’s."],
     ["moon", "An owl’s feathers are so soft that it flies almost without a sound."],
     ["quilt", "Cinnamon is bark. It comes from the inside layer of a tree’s bark, and it curls up into sticks as it dries."],
     ["bat", "Bats are the only mammals that can truly fly. About one mammal in five is a bat."],
     ["magnifier", "Most snails have thousands of tiny teeth, all of them on their tongue."],
     ["corn", "Candy corn was first sold as “Chicken Feed”. It has been around since the 1880s."],
     ["heart", "In England and Japan, a black cat is said to bring good luck."],
     ["lantern", "Before pumpkins, people in Ireland and Scotland carved their lanterns out of turnips."]],
    [["turkey", "Wild turkeys can fly, and at night they sleep up in the trees."],
     ["cards", "The sandwich is named for an Earl of Sandwich. The story goes that he wanted a supper he could eat without leaving his card game."],
     ["petal", "Cranberries bounce. Each one has four little pockets of air inside, and that’s also why they float."],
     ["tree", "A beaver’s teeth are orange. The color comes from iron in the coating that protects them."],
     ["moon", "Jupiter’s red spot is a storm bigger than the whole Earth. People have been watching it since at least 1831."],
     ["detective", "An owl can turn its head three quarters of the way around, to look behind itself."],
     ["question", "Sweet potatoes aren’t yams. They’re in the same family as morning glories."],
     ["envelope", "Sarah Josepha Hale wrote letters for 17 years to make Thanksgiving a holiday. She also wrote “Mary Had a Little Lamb”."],
     ["balloon", "The first Macy’s parade, in 1924, had live animals from the zoo. Felix the Cat came along in 1927, as a balloon."],
     ["heart", "Black bear cubs are born while their mother is tucked away for the winter. They weigh less than a pound."]],
    [["wreath", "The red parts of a poinsettia are leaves. Its flowers are the tiny yellow buds in the middle."],
     ["sleigh", "A reindeer’s eyes change color with the seasons. They shine gold in summer and blue in winter."],
     ["tree", "It takes about seven years to grow a Christmas tree."],
     ["ornament", "Every year since 1947, Norway has sent London a Christmas tree, as thanks for its help in the war."],
     ["bulb", "The first Christmas tree with electric lights was in New York in 1882. It had 80 bulbs, in red, white and blue."],
     ["santa", "Rudolph was made up in 1939 for a department store in Chicago. The song came ten years later."],
     ["globe", "Around December 21, when our day is the shortest, Australia has its longest."],
     ["star", "“Silent Night” was first sung on Christmas Eve in 1818, in a village church in Austria, with a guitar."],
     ["dove", "On cold winter nights, a chickadee lets its body cool down by as much as 20 degrees to save energy."],
     ["ornament", "The first tinsel, made in Germany in 1610, was real silver."],
     ["bulb", "The first New Year’s Eve ball in Times Square came down in 1907. It was iron and wood, with a hundred light bulbs."]]
  ];

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function button(className, words, tapped) {
    var b = el("button", className, words);
    b.type = "button";
    b.addEventListener("click", tapped);
    return b;
  }

  // What a day has. day counts days, as dayNumber in home.js does.
  function on(day) {
    var turn = Math.floor(day / 3), date = new Date(day * 86400000), facts = FACTS[date.getUTCMonth()];
    if (day % 3 === 0 && facts.length) return { kind: "fact", is: facts[Math.floor((date.getUTCDate() - 1) / 3) % facts.length] };
    if (day % 3 === 1) return { kind: "rather", is: RATHERS[turn % RATHERS.length] };
    return { kind: "riddle", is: RIDDLES[turn % RIDDLES.length] };
  }

  function draw(name) {
    var box = window.drawPicture(name);
    if (!box.querySelector("svg")) box.innerHTML = '<svg viewBox="0 0 48 48">' + window.holidayArt(name) + "</svg>";
    return box;
  }

  // One side of the card.
  function side(picture, title, words) {
    var box = el("div", "little-side");
    box.appendChild(draw(picture));
    box.appendChild(el("h2", "", title));
    box.appendChild(el("p", "little-words", words));
    return box;
  }

  // Fills the box with a day's card. seen(day) says what was done with it before: true for an answer looked at, or the choice, 1 or 2.
  function fill(box, day, was, keep) {
    var one = on(day), card = el("div", "little-card " + one.kind), front, back;
    box.textContent = "";
    box.appendChild(card);
    if (one.kind === "fact") return card.appendChild(side(one.is[0], "Did you know?", one.is[1]));
    function turn(over, tapped) {
      card.classList.toggle("over", over);
      front.inert = over;
      back.inert = !over;
      front.setAttribute("aria-hidden", String(over)); // for phones from before inert
      back.setAttribute("aria-hidden", String(!over));
      if (tapped) (over ? back : front).querySelector("h2").focus({ preventScroll: true }); // so a screen reader reads that side
    }
    if (one.kind === "riddle") {
      front = side("question", "A riddle for today", one.is[0]);
      front.appendChild(button("quiet", "See the answer", function () { keep(1); turn(true, true); }));
      back = side("question", "The answer", one.is[1]);
      back.appendChild(button("quiet", "Back to the riddle", function () { turn(false, true); }));
    } else {
      front = side("door", "Would you rather…", "");
      front.querySelector(".little-words").remove();
      back = side("door", "You’d rather", "");
      var picked = function (n) { back.querySelector(".little-words").textContent = one.is[n - 1]; };
      one.is.forEach(function (words, i) {
        if (i) front.appendChild(el("span", "little-or", "or"));
        front.appendChild(button("quiet", words, function () { was = i + 1; picked(was); keep(was); turn(true, true); }));
      });
      back.appendChild(button("quiet", "Ask someone else", function () {
        window.daily.share("Would you rather " + one.is[0] + ", or " + one.is[1] + "? I’d rather " + one.is[was - 1] + ".", this);
      }));
      back.appendChild(button("little-again", "Change my mind", function () { turn(false, true); }));
      if (was) picked(was);
    }
    [front, back].forEach(function (s) { s.querySelector("h2").tabIndex = -1; card.appendChild(s); });
    back.classList.add("little-back");
    turn(!!was);
  }

  window.little = { on: on, fill: fill, draw: draw, RIDDLES: RIDDLES, RATHERS: RATHERS, FACTS: FACTS };
})();
