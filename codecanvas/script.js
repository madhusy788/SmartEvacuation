const building = {
            f3: { name: "Floor 3", hub: "Lobby 3", rooms: ["Room 301", "Room 302", "Room 303", "Washroom 3", "Stairs F3", "Balcony"] },
            f2: { name: "Floor 2", hub: "Lobby 2", rooms: ["Room 201", "Room 202", "Kitchen", "Washroom 2", "Stairs F2", "Server Room"] },
            f1: { name: "Floor 1", hub: "Lobby 1", rooms: ["Room 101", "Room 102", "Office", "Washroom 1", "Stairs F1", "Storage"] },
            ground: { name: "Ground Floor", hub: "Main Hall", rooms: ["Main Entrance", "Reception", "Control Room", "Kitchen", "Washroom", "Stairs GF", "Exit A", "Exit B"] },
            basement: { name: "Basement", hub: "Parking", rooms: ["Electrical Room", "Generator", "Emergency Exit", "Stairs Basement"] }
        };
        function toggleDarkMode() {
    document.body.classList.toggle("dark-mode");
       } 
        let currentFloor = 'ground';
        let activeHazard = null;
        let evacRoute = [];
        let currentStepIndex = 0;

        // Initialize display
        function loadFloor(floorId) {
            currentFloor = floorId;
            updateTabStyles();
            renderRooms();
        }

        function updateTabStyles() {
            document.querySelectorAll('.tabs button').forEach(btn => btn.classList.remove('active'));
            document.getElementById(`btn-${currentFloor}`).classList.add('active');
        }

        function renderRooms() {
            const display = document.getElementById('map-display');
            display.innerHTML = '';
            
            const floorData = building[currentFloor];
            
            // Render the Hub/Lobby first
            createRoomElement(floorData.hub, true);

            // Render other rooms
            floorData.rooms.forEach(roomName => {
                createRoomElement(roomName, false);
            });
        }

        function createRoomElement(name, isHub) {
            const display = document.getElementById('map-display');
            const div = document.createElement('div');
            
            let className = 'room';
            if (activeHazard === name) className += ' hazard';
            if (isCurrentPath(name)) className += ' path';
            if (name.toLowerCase().includes('exit') || name === 'Main Entrance') className += ' exit';
            
            div.className = className;
            
            let symbol = '🏠';
            if (activeHazard === name) symbol = '🔥';
            else if (isCurrentPath(name)) symbol = '👣';
            else if (name.toLowerCase().includes('exit') || name === 'Main Entrance') symbol = '🚪';
            else if (name.includes('Stairs')) symbol = '📶';

            div.innerHTML = `<span class="symbol">${symbol}</span><strong>${name}</strong>`;
            div.onclick = () => triggerHazard(name);
            display.appendChild(div);
        }

        function isCurrentPath(name) {
            if (!evacRoute[currentStepIndex]) return false;
            return evacRoute[currentStepIndex].room === name;
        }

        function triggerHazard(roomName) {
          if (evacRoute.length > 0) return;

          activeHazard = roomName;

          // 🔊 Play Alarm
          const alarm = document.getElementById('alarm-sound');
          alarm.currentTime = 0;  // Restart if already playing
          alarm.play().catch(error => {
        console.log("Audio play blocked:", error);
      });

        document.getElementById('status-bar').innerText =
        `⚠️ HAZARD DETECTED IN ${roomName.toUpperCase()}!`;
        document.getElementById('status-bar').style.borderLeftColor = 'var(--danger)';

       calculatePath(roomName);
       renderRooms();
    }

        function calculatePath(startRoom) {
            const route = [];
            
            // Logic based on connectivity in source
            if (currentFloor === 'basement') {
                // Basement has a dedicated emergency exit
                route.push({ floor: 'basement', room: 'Emergency Exit' });
            } else if (currentFloor === 'ground') {
                // Ground floor has three external exits
                route.push({ floor: 'ground', room: 'Main Entrance' });
            } else {
                // Floors 1-3 must use the stairwell chain
                const floors = ['f3', 'f2', 'f1'];
                const startIndex = floors.indexOf(currentFloor);
                
                for (let i = startIndex; i < floors.length; i++) {
                    route.push({ floor: floors[i], room: `Stairs ${floors[i].toUpperCase()}` });
                }
                route.push({ floor: 'ground', room: 'Stairs GF' });
                route.push({ floor: 'ground', room: 'Exit A' });
            }

            evacRoute = route;
            currentStepIndex = 0;
            updateInstruction();
        }

        function updateInstruction() {
            const btn = document.getElementById('next-step-btn');
            const guide = document.getElementById('guide-text');
            
            if (currentStepIndex < evacRoute.length) {
                const nextPoint = evacRoute[currentStepIndex];
                guide.innerHTML = `<strong>STEP ${currentStepIndex + 1}:</strong> Proceed immediately to <b>${nextPoint.room}</b> on the ${building[nextPoint.floor].name}.`;
                btn.style.display = 'block';
                
                // Auto-switch floor view to follow path
                if (currentFloor !== nextPoint.floor) {
                    loadFloor(nextPoint.floor);
                }
            } else {
                guide.innerHTML = "<b style='color:var(--success)'>SAFE ZONE REACHED.</b> You have successfully exited the building.";
                btn.style.display = 'none';
                document.getElementById('status-bar').innerText = "✅ YOU ARE SAFE NOW!";
                document.getElementById('status-bar').style.borderLeftColor = 'var(--success)';
            }
        }

        function executeStep() {
            currentStepIndex++;
            updateInstruction();
            renderRooms();
        }
        
        function resetAll() {
            const alarm = document.getElementById('alarm-sound');
             alarm.pause();
             alarm.currentTime = 0;
            activeHazard = null;
            evacRoute = [];
            currentStepIndex = 0;
            currentFloor = 'ground';
            document.getElementById('status-bar').innerText = "Select a floor and click a room to report a hazard.";
            document.getElementById('status-bar').style.borderLeftColor = 'var(--accent)';
            document.getElementById('guide-text').innerText = "Identify the danger zone on the map to begin evacuation pathfinding.";
            document.getElementById('next-step-btn').style.display = 'none';
            loadFloor('ground');
        }
        function toggleDarkMode() {
    document.body.classList.toggle("dark-mode");

    const btn = document.querySelector(".dark-toggle-btn");

    if (document.body.classList.contains("dark-mode")) {
        btn.innerText = "Switch to Light Mode";
    } else {
        btn.innerText = "Switch to Dark Mode";
    }
    }

        // Initial load
        loadFloor('ground');