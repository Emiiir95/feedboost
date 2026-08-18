```
@startuml Room Composition Price Service - Step + IO Explanation Diagram

!theme vibrant
skinparam backgroundColor #FAFAFA
skinparam sequenceMessageAlign center
skinparam BoxPadding 10
skinparam ParticipantPadding 20
skinparam SequenceGroupBorderColor #34495E
skinparam SequenceGroupBackgroundColor #ECF0F1
skinparam NoteBorderColor #E67E22
skinparam NoteBackgroundColor #FEF5E7
skinparam SequenceLifeLineBorderColor #2C3E50

title <size:16><b>Room Composition Price Service</b></size>\n<size:12>Diagramme de séquence - Vue par étapes</size>\n<size:10><i>Service de calcul des prix pour les réservations de voyage</i></size>


== APERÇU DES MÉTHODES PRINCIPALES ==

note over Service #E8DAEF
  <b>RoomCompositionPriceService</b>

  Ce service expose 2 méthodes principales de calcul:

  <b>1. calculateStandardPrice(rooms, counts, studentDiscount)</b>
     → Utilisé par RoomCompositionService pour calculer
       le prix des compositions de chambres (exploration)

  <b>2. calculateTotalPriceFromPassengers(passengersData, roomsPrices, studentPriceReduction)</b>
     → Utilisé par les UseCases de réservation pour calculer
       le prix total d'une réservation avec passagers assignés

  <b>Méthodes internes partagées:</b>
  - countPassengers(): compte les passagers par type
  - calculateFlexPrice(): prix simplifié pour mode flex
  - assignPassengers(): distribue les passagers dans les chambres
  - calculateRoomPrice(): calcule le prix d'une chambre
  - buildRoomsFromPassengers(): reconstruit les chambres depuis les assignations
end note


== MÉTHODE 1: calculateStandardPrice ==

Client -> Service: calculateStandardPrice(rooms, counts, studentDiscount)
activate Service #4A90E2

note right of Service
  <b>Fonction calculateStandardPrice</b>

  <b>Objectif:</b> Calculer le prix total pour une composition
  de chambres donnée avec distribution automatique des passagers.

  <b>Entrée:</b>
    - rooms: RoomOccupancyInterface[]
      • roomCapacity, quantityRoom
      • adultPrice, childPrice, babyPrice
      • adults, children, babies, flexAdults (initialement à 0)
    - counts: CountsInterface
      • adults, children, babies, flexAdults
    - studentDiscount: number

  <b>Sortie:</b>
    - number (prix total - réduction étudiante)

  <b>Exemple:</b>
    - rooms: [{capacity:4, adultPrice:1450, childPrice:1100, babyPrice:350}]
    - counts: {adults:2, children:2, babies:1, flexAdults:0}
    - studentDiscount: 0
    → Prix = 5450€
end note

group assignPassengers

  Service -> AP: assignPassengers(rooms, counts)
  activate AP #5DADE2

  note over AP
    <b>Fonction assignPassengers</b>

    <b>Etape 1:</b> distributeOneAdultPerRoom
             → place 1 adulte par chambre si possible
    <b>Etape 2:</b> distributePassengers (children)
             → remplit les lits disponibles avec les enfants
    <b>Etape 3:</b> distributePassengers (adults restants)
             → remplit les lits disponibles avec les adultes restants
    <b>Etape 4:</b> distributeBabies
             → répartit les bébés en round-robin (ne consomment pas de lit)

    <b>Entrée:</b>
      - rooms: RoomPriceInfoInterface[] (chambres vides)
      - counts: CountsInterface

    <b>Sortie:</b>
      - RoomOccupancyInterface[] (chambres remplies)
  end note

  AP -> AP: distributeOneAdultPerRoom(rooms, counts)
  note right of AP
    <b>Fonction distributeOneAdultPerRoom</b>

    Pour chaque chambre (index i):
    - Si i < counts.adults → adults = 1
    - Sinon → adults = 0

    <b>Exemple:</b>
    - 1 chambre, 2 adultes
    - Résultat: [{adults:1, children:0, babies:0}]
    - Il reste 1 adulte pour la phase suivante
  end note

  AP -> AP: distributePassengers(rooms, counts, 'children')
  note right of AP
    <b>Fonction distributePassengers (enfants)</b>

    Pour chaque chambre:
    - available = capacity - adults - children
    - toAdd = min(available, remaining)
    - room.children += toAdd
    - remaining -= toAdd

    <b>Exemple:</b>
    - Chambre: {capacity:4, adults:1, children:0}
    - children restants: 2
    - available = 4 - 1 - 0 = 3
    - Après: {adults:1, children:2}
  end note

  AP -> AP: distributePassengers(rooms, counts, 'adults')
  note right of AP
    <b>Fonction distributePassengers (adultes restants)</b>

    Même logique que pour les enfants,
    mais pour les adultes non encore placés.

    <b>Exemple:</b>
    - Chambre: {capacity:4, adults:1, children:2}
    - adultsRemaining: 1
    - available = 4 - 1 - 2 = 1
    - Après: {adults:2, children:2}
  end note

  AP -> AP: distributeBabies(rooms, counts)
  note right of AP
    <b>Fonction distributeBabies</b>

    <b>Protection:</b> si rooms.length === 0, retourne rooms

    Distribution équitable en round-robin:
    - base = floor(babies / rooms.length)
    - rest = babies % rooms.length
    - Les premières chambres reçoivent 1 bébé de plus

    <b>Exemple:</b>
    - 1 chambre, 1 bébé
    - base = 1, rest = 0
    - Résultat: {babies: 1}
  end note

  AP --> Service: occupancies (chambres remplies)
  deactivate AP

end

group calculateRoomPrice (pour chaque chambre)

  Service -> CRP: calculateRoomPrice(room)
  activate CRP #EC7063

  note over CRP
    <b>Fonction calculateRoomPrice</b>

    <b>Calcul:</b>
    - occupied = adults + children
    - empty = max(0, capacity - occupied)
    - base = adults × adultPrice + children × childPrice

    <b>Règle spéciale (lits vides ET bébés):</b>
    Si empty > 0 ET babies > 0:
      - priceA = base + empty × adultPrice (facturer lits vides)
      - priceB = base + babies × babyPrice (facturer bébés)
      - roomPrice = MAX(priceA, priceB)

    <b>Cas standard:</b>
      roomPrice = base + empty × adultPrice + babies × babyPrice

    <b>Exemple (chambre pleine avec bébé):</b>
    - capacity:4, adults:2, children:2, babies:1
    - prices: adult=1450, child=1100, baby=350
    - occupied = 4, empty = 0
    - base = 2×1450 + 2×1100 = 5100
    - roomPrice = 5100 + 0 + 350 = 5450€
  end note

  CRP --> Service: roomPrice
  deactivate CRP

end

Service -> Service: total = sum(roomPrices)
Service -> Service: return max(0, total - studentDiscount)

Service --> Client: totalPrice
deactivate Service


== MÉTHODE 2: calculateTotalPriceFromPassengers ==

note over Service #9B59B6
  <b>Méthode principale pour les réservations</b>

  Utilisée par:
  - createReservation.useCase
  - upsertReservation.useCase
  - createAdminReservation.useCase

  Cette méthode gère automatiquement le choix
  entre mode FLEX et mode STANDARD.
end note

Client -> Service: calculateTotalPriceFromPassengers(passengersData, roomsPrices, studentPriceReduction)
activate Service #9B59B6

note right of Service
  <b>Fonction calculateTotalPriceFromPassengers</b>

  <b>Entrée:</b>
    - passengersData: PassengerDataForPriceInterface[]
      • typology: ADULT | CHILD | BABY
      • isFlex: boolean
      • isStudent: boolean
      • roomIndex: number | null
      • roomCapacity: number | null
    - roomsPrices: RoomPriceFromRepositoryInterface[]
      • numberOfBed: number
      • adultPrice, childPrice, babyPrice: number
    - studentPriceReduction: number (réduction par étudiant)

  <b>Sortie:</b>
    - number (prix total)
end note

group Étape 1: Compter les passagers

  Service -> CP: countPassengers(passengersData)
  activate CP #52D017

  note over CP
    <b>Fonction countPassengers</b>

    Parcourt les passagers et incrémente:
    - ADULT + isFlex=true → flexAdults++
    - ADULT + isFlex=false → adults++
    - CHILD → children++
    - BABY → babies++

    <b>Sortie:</b>
    { adults, children, babies, flexAdults }
  end note

  CP --> Service: counts
  deactivate CP

end

group Étape 2: Calculer la réduction étudiante

  Service -> Service: studentDiscount = studentPriceReduction × nb_étudiants

  note right of Service
    <b>Calcul réduction étudiante</b>

    studentDiscount = studentPriceReduction
                    × passengersData.filter(p => p.isStudent).length

    <b>Exemple:</b>
    - studentPriceReduction = 120€
    - 2 étudiants parmi les passagers
    - studentDiscount = 120 × 2 = 240€
  end note

end

group Étape 3: Déterminer le mode et calculer le prix

  alt <b>Mode FLEX</b>\nflexAdults > 0 AND adults = 0 AND children = 0 AND babies = 0

    note over Service #E8F8F5
      <b>Condition Mode Flex</b>

      Le mode flex est activé UNIQUEMENT si:
      ✓ Il y a au moins 1 flexAdult
      ✓ Il n'y a PAS d'adultes standard
      ✓ Il n'y a PAS d'enfants
      ✓ Il n'y a PAS de bébés

      <b>IMPORTANT:</b>
      Si des bébés sont présents avec des flexAdults,
      on passe en mode STANDARD pour les facturer
      correctement.
    end note

    Service -> CFP: calculateFlexPrice(roomPrices, counts, studentDiscount)
    activate CFP #EC7063

    note over CFP
      <b>Fonction calculateFlexPrice</b>

      <b>Court-circuit:</b>
      Si roomsPrices.length = 0 OU flexAdults = 0
      → return 0

      <b>Calcul:</b>
      - minAdultPrice = min(roomsPrices.map(r => r.adultPrice))
      - flexPrice = flexAdults × minAdultPrice - studentDiscount
      - return max(0, flexPrice)

      <b>Exemple:</b>
      - 2 flex adults
      - Prix disponibles: 1800€ (2 lits), 1600€ (3 lits), 1450€ (4 lits)
      - minAdultPrice = 1450€
      - Prix = 2 × 1450 - 0 = 2900€
    end note

    CFP --> Service: flexPrice
    deactivate CFP

  else <b>Mode STANDARD</b>\npassagers avec assignation de chambres

    note over Service #FFF3E0
      <b>Mode Standard</b>

      Les passagers ont été assignés à des chambres
      via l'interface web (roomIndex + roomCapacity).
      On reconstruit les chambres depuis ces assignations.
    end note

    Service -> BRP: buildRoomsFromPassengers(passengersData, roomsPrices)
    activate BRP #F5B041

    note over BRP
      <b>Fonction buildRoomsFromPassengers</b>

      <b>Etape 1:</b> Grouper les passagers par clé
               (roomCapacity-roomIndex)
               Ignore les passagers sans assignation
               (roomCapacity=null ou roomIndex=null)

      <b>Etape 2:</b> Pour chaque groupe, créer une
               RoomOccupancyInterface avec:
               - priceInfo trouvé par numberOfBed
               - compte de chaque type de passager

      <b>Etape 3:</b> Si priceInfo non trouvé:
               - Log warning
               - Prix par défaut à 0

      <b>Exemple:</b>
        Passagers:
        - Adult1: roomCapacity=2, roomIndex=1
        - Adult2: roomCapacity=2, roomIndex=1
        - Child1: roomCapacity=3, roomIndex=2
        - Adult3: roomCapacity=3, roomIndex=2

        Groupes créés:
        - "2-1": [Adult1, Adult2]
        - "3-2": [Child1, Adult3]

        Résultat:
        - {capacity:2, adults:2, children:0, babies:0}
        - {capacity:3, adults:1, children:1, babies:0}
    end note

    BRP --> Service: rooms
    deactivate BRP

    Service -> Service: calculateStandardPrice(rooms, counts, studentDiscount)

    note right of Service
      <b>Appel calculateStandardPrice</b>

      Utilise la même logique que décrite plus haut:
      1. assignPassengers (distribution)
      2. calculateRoomPrice (pour chaque chambre)
      3. Retourne total - studentDiscount
    end note

  end

end

Service --> Client: totalPrice
deactivate Service


== RÉCAPITULATIF DES EXEMPLES ==

note over Service #FCF3CF
  <b>Exemple 1 - Mode Flex pur:</b>
    - passengersData: 2 adultes flex
    - counts: {adults:0, children:0, babies:0, flexAdults:2}
    - Condition flex: ✓ (flexAdults>0, adults=0, children=0, babies=0)
    - minAdultPrice = 1450€
    - Prix = 2 × 1450 = 2900€

  <b>Exemple 2 - Mode Flex avec bébés (→ Standard):</b>
    - passengersData: 2 adultes flex + 1 bébé
    - counts: {adults:0, children:0, babies:1, flexAdults:2}
    - Condition flex: ✗ (babies > 0)
    - Mode STANDARD activé
    - Les bébés sont correctement facturés

  <b>Exemple 3 - Mode Standard classique:</b>
    - passengersData: 2 adultes + 2 enfants + 1 bébé
      (assignés à chambre de 4 lits, roomIndex=1)
    - counts: {adults:2, children:2, babies:1, flexAdults:0}
    - Mode STANDARD
    - buildRoomsFromPassengers crée 1 chambre
    - assignPassengers distribue les passagers
    - calculateRoomPrice:
      base = 2×1450 + 2×1100 = 5100€
      babiesPrice = 1×350 = 350€
      total = 5450€

  <b>Exemple 4 - Avec réduction étudiante:</b>
    - Même que exemple 3
    - studentPriceReduction = 120€
    - 1 passager étudiant
    - studentDiscount = 120€
    - Prix final = 5450 - 120 = 5330€
end note


== INTERFACES ==

note over Service #E3F2FD
  <b>RoomPriceInfoInterface</b>
  {
    roomCapacity: number
    quantityRoom: number
    adultPrice: number
    childPrice: number
    babyPrice: number
  }

  <b>RoomOccupancyInterface</b> extends RoomPriceInfoInterface
  {
    adults: number
    children: number
    babies: number
    flexAdults: number
  }

  <b>PassengerDataForPriceInterface</b>
  {
    typology: ADULT | CHILD | BABY
    isFlex: boolean
    isStudent: boolean
    roomIndex: number | null
    roomCapacity: number | null
  }

  <b>RoomPriceFromRepositoryInterface</b>
  {
    numberOfBed: number
    adultPrice: number
    childPrice: number
    babyPrice: number
  }

  <b>CountsInterface</b>
  {
    adults: number
    children: number
    babies: number
    flexAdults: number
  }
end note

@enduml
```
