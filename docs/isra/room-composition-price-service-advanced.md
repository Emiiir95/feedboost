```
@startuml Room Composition Price Service - Enhanced Sequence Diagram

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

title <size:16><b>Room Composition Price Service</b></size>\n<size:12>Diagramme de séquence détaillé - Algorithme Greedy</size>\n<size:10><i>Version enrichie avec validations et transformations de données</i></size>


== PHASE 1: PRÉPARATION & VALIDATION ==

Client -> Service: **calculatePrice(params)**\n<size:10>{roomsComposition, roomsPrices, passengers}</size>
activate Service #4A90E2

note right of Service #FCF3CF
  <b>Complexité Phase 1: O(n+m)</b>
  ----
  n = nombre de types de chambres
  m = nombre de passagers
  ----
  <b>Entrées attendues:</b>
  • roomsComposition: Array<{capacity, quantity}>
  • roomsPrices: Array<{beds, prices}>
  • passengers: Array<{typology, isFlex?}>
end note

group Validation implicite
  Service -> Service: Vérifier params.roomsPrices?
  note right #E8F8F5
    <b>Cas limites gérés:</b>
    - roomsPrices = [] → flex price = 0
    - roomsComposition = [] → price = 0
    - passengers = [] → chambres vides
    ----
    ATTENTION:
    Pas de validation explicite
    des passagers > capacité
  end note
end

|||
Service -> BRM: **buildRoomPriceMap**(roomsPrices)
activate BRM #52D017

note over BRM #D5F4E6
  <b>Objectif:</b> Index O(1) lookup
  ----
  <b>Transformation:</b>
  Array → Map<capacity, priceInfo>
end note

loop Pour chaque roomPrice
  BRM -> BRM: map.set(numberOfBed, priceInfo)
  note right
    <b>Structure Map:</b>
    Key: 2 → Value: {
      numberOfBed: 2,
      adultPrice: 1000,
      childPrice: 500,
      babyPrice: 200
    }
  end note
end

BRM --> Service: **Map<number, RoomPriceInfo>**\n<size:10>O(1) access time</size>
deactivate BRM

note left of Service #E8DAEF
  <b>Avantage:</b>
  Recherche prix en O(1)
  vs O(n) avec Array.find()
  ----
  Pour 10 types de chambres:
  • Avant: ~10 comparaisons
  • Après: 1 lookup
end note

|||
Service -> CP: **countPassengers**(passengers)
activate CP #52D017

note over CP #D5F4E6
  <b>Objectif:</b> Comptage typologies
  ----
  <b>Séparation clé:</b>
  Flex adults traités différemment
end note

CP -> CP: Initialiser compteurs à 0
note right
  acc = {
    adults: 0,
    children: 0,
    babies: 0,
    flexAdults: 0
  }
end note

loop Pour chaque passenger
  alt typology = ADULT
    alt isFlex = true
      CP -> CP: flexAdults++
      note right #FFF9C4
        <b>Flex Adult</b>
        Facturé séparément
        au prix minimum
      end note
    else isFlex = false
      CP -> CP: adults++
      note right #E3F2FD
        <b>Adult Standard</b>
        Distribué dans
        les chambres
      end note
    end
  else typology = CHILD
    CP -> CP: children++
  else typology = BABY
    CP -> CP: babies++
    note right #FCE4EC
      <b>Baby</b>
      Ne compte pas
      dans capacité
    end note
  end
end

CP --> Service: **PassengerCounts**\n<size:10>{adults, children, babies, flexAdults}</size>
deactivate CP

note left of Service
  <b>Exemple résultat:</b>
  {
    adults: 3,
    children: 2,
    babies: 1,
    flexAdults: 2
  }
  ----
  Total en chambres: 5 (3A+2C)
  Flex: 2 (à part)
  Babies: 1 (round-robin)
end note

== PHASE 2: CONSTRUCTION DES CHAMBRES ==

|||
Service -> BER: **buildEmptyRooms**(composition, priceMap)
activate BER #F5B041

note over BER #FEF5E7
  <b>Objectif:</b> Préparer conteneurs
  ----
  <b>Stratégie:</b> Greedy DESC
  Grandes chambres d'abord
end note

BER -> BER: **Copier** roomsComposition
note right #E8F8F5
  [...roomsComposition]
  ----
  Immutabilité préservée
end note

BER -> BER: **Trier** par capacité DESC
note right #FCF3CF
  <b>Algorithme de tri:</b>
  .sort((a, b) =>
    b.roomCapacity - a.roomCapacity)
  ----
  <b>Exemple:</b>
  Avant: [2, 3, 2, 4]
  Après: [4, 3, 2, 2]
  ----
  <b>Complexité:</b> O(k log k)
  k = types de chambres
end note

BER -> BER: Initialiser emptyRooms = []

loop Pour chaque composition [capacité DESC]
  BER -> BER: priceInfo = **priceMap.get**(capacity)

  alt priceInfo existe
    note right #D5F4E6
      <b>Prix trouvé</b>
      Créer les chambres
    end note

    loop quantityRoom fois
      BER -> BER: **Créer** RoomOccupancy
      note right #E3F2FD
        <b>Chambre vide:</b>
        {
          capacity: N,
          adults: 0,
          children: 0,
          babies: 0,
          priceInfo: {
            numberOfBed: N,
            adultPrice: X,
            childPrice: Y,
            babyPrice: Z
          }
        }
        ----
        <b>État initial:</b>
        Aucun passager assigné
      end note

      BER -> BER: emptyRooms.push(room)
    end

  else priceInfo inexistant
    BER -> BER: **continue** (ignorer)
    note right #FFEBEE
      <b>Chambre ignorée</b>
      Capacité sans prix défini
      ----
      <b>Exemple:</b>
      Chambre 5 lits demandée
      mais prix uniquement pour
      2, 3, 4 lits
      → Chambre 5 ignorée
    end note
  end
end

BER --> Service: **RoomOccupancy[]** (vides)\n<size:10>Triées par capacité DESC</size>
deactivate BER

note left of Service #E8DAEF
  <b>Exemple résultat:</b>
  [
    {capacity: 4, adults: 0, ...},
    {capacity: 3, adults: 0, ...},
    {capacity: 3, adults: 0, ...},
    {capacity: 2, adults: 0, ...}
  ]
  ----
  Total places: 4+3+3+2 = 12 lits
end note

== PHASE 3: ATTRIBUTION DES PASSAGERS ==

|||
Service -> AP: **assignPassengers**(rooms, counts)
activate AP #5DADE2

note over AP #E0F7FA
  <b>Objectif:</b> Distribuer passagers
  ----
  <b>4 PHASES SÉQUENTIELLES</b>
  Ordre important
end note

group PHASE 1: Un adulte par chambre

  AP -> AP: **distributeOneAdultPerRoom**(rooms, adults)

  note over AP #E8F5E9
    <b>Stratégie:</b>
    Garantir 1 adulte/chambre si possible
    ----
    <b>Algorithme:</b>
    rooms.map((room, i) => ({
      ...room,
      adults: i < adultsCount ? 1 : 0
    }))
  end note

  loop Pour chaque chambre (index i)
    alt i < totalAdults
      AP -> AP: room[i].adults = 1
      note right #C8E6C9
        <b>Adulte placé</b>
        Index: i
        Adultes restants: n-i-1
      end note
    else i >= totalAdults
      AP -> AP: room[i].adults = 0
      note right #FFF9C4
        <b>Pas d'adulte</b>
        Chambre peut recevoir
        des enfants seuls
      end note
    end
  end

  note right of AP #E3F2FD
    <b>Résultat Phase 1:</b>
    ----
    <b>Exemple:</b> 3 chambres, 2 adultes
    Avant: [0A, 0A, 0A]
    Après: [1A, 1A, 0A]
    ----
    Adultes distribués: min(rooms.length, adults)
  end note

end

|||

group PHASE 2: Distribution enfants

  AP -> AP: **distributePassengers**(rooms, children, 'children')

  note over AP #FFF3E0
    <b>Stratégie:</b>
    Remplir chambres séquentiellement
    jusqu'à capacité maximale
  end note

  AP -> AP: Copier rooms (immutabilité)
  AP -> AP: remaining = children

  loop Pour chaque chambre && remaining > 0
    AP -> AP: occupied = adults + children
    AP -> AP: available = capacity - occupied

    note right
      <b>Calcul espace dispo:</b>
      ----
      Capacité: 4 lits
      Occupés: 1A + 0C = 1
      Disponible: 4 - 1 = 3
      ----
      Les bébés ne comptent PAS
      dans occupied
    end note

    alt available > 0
      AP -> AP: toAdd = min(available, remaining)
      AP -> AP: room.children += toAdd
      AP -> AP: remaining -= toAdd

      note right #C8E6C9
        <b>Enfants placés:</b> toAdd
        ----
        <b>Exemple:</b>
        Available: 3
        Remaining: 5
        → Placer: 3 enfants
        → Restants: 2
      end note
    else available = 0
      note right #FFF9C4
        <b>Chambre pleine</b>
        Passer à la suivante
      end note
    end
  end

  note right of AP #FCE4EC
    <b>Résultat Phase 2:</b>
    ----
    <b>Exemple:</b> 2 chambres triples, 5 enfants
    Avant: [1A+0C, 1A+0C]
    Après: [1A+2C, 1A+2C] + 1 enfant non placé
    ----
    Si remaining > 0 après boucle:
    Passagers ignorés silencieusement
  end note

end

|||

group PHASE 3: Adultes restants

  AP -> AP: Calculer adultes restants
  note right #E8F8F5
    <b>Formule:</b>
    adultsRemaining = max(0, adults - rooms.length)
    ----
    <b>Exemple 1:</b>
    5 adultes, 3 chambres
    → Restants: max(0, 5-3) = 2

    <b>Exemple 2:</b>
    2 adultes, 4 chambres
    → Restants: max(0, 2-4) = 0
  end note

  AP -> AP: **distributePassengers**(rooms, adultsRemaining, 'adults')

  note over AP #FFF3E0
    <b>Stratégie:</b>
    Même algorithme que Phase 2
    mais pour champ 'adults'
  end note

  loop Pour chaque chambre && remaining > 0
    AP -> AP: [Même logique que Phase 2]
    note right
      Remplir espaces disponibles
      avec adultes supplémentaires
    end note
  end

  note right of AP #E3F2FD
    <b>Résultat Phase 3:</b>
    ----
    <b>Exemple:</b> Chambre triple avec 1A+2C
    Available: 3 - (1+2) = 0
    → Aucun adulte additionnel

    Chambre quadruple avec 1A+1C
    Available: 4 - (1+1) = 2
    → Peut recevoir 2 adultes de plus
  end note

end

|||

group PHASE 4: Distribution bébés (Round-Robin)

  AP -> AP: **distributeBabies**(rooms, babies)

  note over AP #FCE4EC
    <b>Stratégie:</b>
    Round-Robin équitable
    ----
    Les bébés ne prennent PAS de place
    Peuvent être dans chambre pleine
  end note

  alt babies = 0 OR rooms.length = 0
    AP -> AP: return rooms (inchangé)
    note right #FFF9C4
      <b>Court-circuit</b>
      Pas de bébés à distribuer
      OU aucune chambre
    end note
  else babies > 0 AND rooms.length > 0

    AP -> AP: Copier rooms

    loop i = 0 to babies-1
      AP -> AP: roomIndex = i % rooms.length
      AP -> AP: rooms[roomIndex].babies++

      note right
        <b>Rotation:</b>
        ----
        <b>Exemple:</b> 3 chambres, 7 bébés
        i=0 → chambre 0 (0%3=0)
        i=1 → chambre 1 (1%3=1)
        i=2 → chambre 2 (2%3=2)
        i=3 → chambre 0 (3%3=0)
        i=4 → chambre 1 (4%3=1)
        i=5 → chambre 2 (5%3=2)
        i=6 → chambre 0 (6%3=0)
        ----
        <b>Résultat:</b> [3B, 2B, 2B]
      end note
    end
  end

  note right of AP #E8DAEF
    <b>Distribution équitable:</b>
    ----
    • Base: babies ÷ rooms
    • Reste: babies % rooms
    ----
    Les premières chambres
    reçoivent 1 bébé de plus
  end note

end

|||

AP --> Service: **RoomOccupancy[]** (remplies)\n<size:10>Passagers distribués selon 4 phases</size>
deactivate AP

note left of Service #C8E6C9
  <b>Exemple final:</b>
  [
    {cap: 4, adults: 2, children: 1, babies: 2},
    {cap: 3, adults: 1, children: 2, babies: 1},
    {cap: 2, adults: 1, children: 1, babies: 0}
  ]
  ----
  <b>Vérification:</b>
  Adultes: 2+1+1 = 4
  Enfants: 1+2+1 = 4
  Bébés: 2+1+0 = 3
end note

== PHASE 4: CALCUL DU PRIX TOTAL ==

|||

par <b>Calcul parallèle conceptuel</b> (fork-join pattern)

  group <b>Calcul prix chambres</b>

    Service -> CRP: **computeRoomsPrice**(rooms)
    activate CRP #EC7063

    note over CRP #FADBD8
      <b>Objectif:</b>
      Sommer prix de toutes chambres
      ----
      <b>Règle complexe:</b>
      MAX(lits vides, bébés)
      si les deux présents
    end note

    CRP -> CRP: totalPrice = 0

    loop Pour chaque chambre

      CRP -> CRP: **calculateRoomPrice**(room)

      note over CRP #FEF5E7
        <b>Calcul détaillé</b>
        pour 1 chambre
      end note

      CRP -> CRP: occupied = adults + children
      CRP -> CRP: emptyBeds = max(0, capacity - occupied)

      note right
        <b>Exemple:</b>
        Capacité: 4 lits
        Occupés: 1A + 2C = 3
        Vides: 4 - 3 = 1
      end note

      CRP -> CRP: base = \n  adults × adultPrice +\n  children × childPrice

      note right
        <b>Prix base:</b>
        Passagers qui occupent
        des lits physiques
        ----
        <b>Exemple:</b>
        2A × 1000€ = 2000€
        1C × 500€ = 500€
        Base = 2500€
      end note

      CRP -> CRP: babiesPrice = babies × babyPrice

      note right
        <b>Prix bébés:</b>
        Calculé séparément
        ----
        <b>Exemple:</b>
        2B × 200€ = 400€
      end note

      alt <b>emptyBeds > 0 ET babies > 0</b>

        note over CRP #FFEBEE
          <b>CAS SPÉCIAL - MAX RULE</b>
          ----
          Compétition entre:
          • Facturer lits vides
          • Facturer bébés
        end note

        CRP -> CRP: priceA = base + emptyBeds × adultPrice

        note right #FFCDD2
          <b>Scénario A: Lits vides</b>
          ----
          On facture tous les lits
          Les bébés sont "gratuits"
          ----
          <b>Exemple:</b>
          Base: 2500€
          Lits vides: 1 × 1000€
          Total A: 3500€
        end note

        CRP -> CRP: priceB = base + babiesPrice

        note right #F8BBD0
          <b>Scénario B: Bébés</b>
          ----
          On ne facture pas lits vides
          On facture les bébés
          ----
          <b>Exemple:</b>
          Base: 2500€
          Bébés: 400€
          Total B: 2900€
        end note

        CRP -> CRP: roomPrice = **MAX(priceA, priceB)**

        note right #C62828
          <b>DÉCISION:</b>
          ----
          MAX(3500€, 2900€) = 3500€
          ----
          <b>→ Scénario A gagne</b>
          Facturer les lits vides

          ━━━━━━━━━━━━━━━━━━━━

          <b>Règle métier:</b>
          On maximise toujours
          le revenu de la chambre
        end note

      else <b>Cas standard</b>

        note over CRP #E8F5E9
          <b>CAS STANDARD</b>
          ----
          • Chambre pleine, OU
          • Pas de bébés, OU
          • Pas de lits vides
          ----
          Calcul simple additif
        end note

        CRP -> CRP: roomPrice = base + \n  emptyBeds × adultPrice + \n  babiesPrice

        note right #C8E6C9
          <b>Calcul additif:</b>
          ----
          <b>Cas 1: Chambre pleine (0 vide)</b>
          price = base + 0 + babiesPrice

          <b>Cas 2: Pas de bébés (0 baby)</b>
          price = base + litsVides + 0

          <b>Cas 3: Les deux (plein + 0 baby)</b>
          price = base + 0 + 0 = base
        end note

      end

      CRP -> CRP: totalPrice += roomPrice

      note right
        <b>Accumulation:</b>
        Running total des chambres
      end note

    end

    CRP --> Service: **roomsPrice** (total)\n<size:10>Somme de toutes les chambres</size>
    deactivate CRP

    note left of Service #FADBD8
      <b>Exemple total chambres:</b>
      ----
      Chambre 1: 3500€
      Chambre 2: 2800€
      Chambre 3: 1500€
      ━━━━━━━━━━━━━━
      Total: 7800€
    end note

  end

else <b>Calcul prix flex adults</b>

  group <b>Traitement séparé flex</b>

    Service -> CFP: **calculateFlexPrice**(flexAdults, roomsPrices)
    activate CFP #EC7063

    note over CFP #E8DAEF
      <b>Objectif:</b>
      Prix minimum pour flex adults
      ----
      <b>Avantage client:</b>
      Tarif le plus avantageux
    end note

    alt flexAdults = 0
      CFP -> CFP: return 0
      note right #FFF9C4
        <b>Court-circuit</b>
        Pas de flex adults
      end note
    else roomsPrices.length = 0
      CFP -> CFP: return 0
      note right #FFF9C4
        <b>Court-circuit</b>
        Pas de prix défini
      end note
    else flexAdults > 0 ET roomsPrices.length > 0

      CFP -> CFP: minPrice = Math.min(\n  ...roomsPrices.map(\n    r => r.adultPrice\n  )\n)

      note right #E3F2FD
        <b>Recherche minimum:</b>
        ----
        <b>Exemple:</b>
        Prix disponibles:
        • Chambre 2 lits: 1000€
        • Chambre 3 lits: 1200€
        • Chambre 4 lits: 1500€
        ----
        <b>Minimum:</b> 1000€
        ----
        <b>Complexité:</b>
        O(n) avec n = types de chambres
      end note

      CFP -> CFP: flexPrice = flexAdults × minPrice

      note right #C8E6C9
        <b>Calcul final:</b>
        ----
        Flex adults: 3
        Prix minimum: 1000€
        ━━━━━━━━━━━━━━
        Total flex: 3 × 1000€ = 3000€
        ----
        <b>Note:</b>
        Les flex ne sont pas dans
        les chambres physiques
      end note

    end

    CFP --> Service: **flexAdultsPrice**\n<size:10>Prix total flex adults</size>
    deactivate CFP

    note left of Service #E8DAEF
      <b>Exemple flex:</b>
      ----
      3 flex adults × 1000€ = 3000€
    end note

  end

end
@enduml
```
