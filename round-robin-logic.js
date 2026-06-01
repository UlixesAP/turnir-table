// round-robin-logic.js - Полная реализация круговой системы

document.addEventListener('DOMContentLoaded', function() {
    // DOM элементы
    const numTeamsSelect = document.getElementById('numTeams');
    const teamsInputContainer = document.getElementById('teamsInputContainer');
    const teamsInputsDiv = document.getElementById('teamsInputs');
    const generateBtn = document.getElementById('generateScheduleBtn');
    const scheduleContainer = document.getElementById('scheduleContainer');
    const matchesInputDiv = document.getElementById('matchesInput');
    const tableContainer = document.getElementById('tableContainer');
    const exportBtn = document.getElementById('exportBtn');

    // Данные турнира
    let teams = [];
    let matches = [];
    let standings = [];
    let tournamentStarted = false;

    // Заполнение выпадающих списков при загрузке
    function populateSelects() {
        // Виды спорта
        const sportSelect = document.getElementById('sportType');
        if (sportSelect) {
            const sports = ['футбол', 'хоккей', 'стритбол', 'баскетбол', 'волейбол', 'лапта', 'регби'];
            sportSelect.innerHTML = sports.map(sport => 
                `<option value="${sport}">${sport.charAt(0).toUpperCase() + sport.slice(1)}</option>`
            ).join('');
        }

        // Места проведения
        const venueSelect = document.getElementById('venue');
        if (venueSelect) {
            const venues = [
                'ул. Коллонтай, д. 32, корп. 2',
                'Искровский пр., д. 4, корп. 3',
                'Искровский пр., д. 6, корп. 7',
                'ул. Запорожская, д. 23, корп. 2',
                'ул. Народная, д. 43',
                'ул. Народная, д. 98',
                'ул. Тельмана, д. 43, корп. 3',
                'Октябрьская наб., д. 118, корп. 7',
                'ул. Караваевская, д. 40, корп. 1',
                'ул. Прибрежная, д. 16',
                'пр. Елизарова, д. 20',
                'ул. Седова, д. 28',
                'пр. Обуховской Обороны (Невский Завод)',
                'ул. Полярников, д. 15',
                'ул. Подвойского, д. 46',
                'ул. Подвойского, д. 42',
                'пр. Солидарности, д.21',
                'ул. Крыленко, д. 27',
                'ул. Дыбенко, д. 13, корп. 1',
                'ул. Дыбенко, д. 17, корп. 3',
                'Железнодорожный пр., д. 32 (ФОК)',
                'ул. Бабушкина, д. 30 (Ледовая арена)'
            ];
            venueSelect.innerHTML = venues.map(venue => 
                `<option value="${venue}">${venue}</option>`
            ).join('');
        }
    }

    populateSelects();

    // Обработчик изменения количества команд
    if (numTeamsSelect) {
        numTeamsSelect.addEventListener('change', function() {
            const num = parseInt(this.value);
            teamsInputsDiv.innerHTML = '';
            
            for (let i = 0; i < num; i++) {
                const inputContainer = document.createElement('div');
                inputContainer.style.marginBottom = '15px';
                
                const label = document.createElement('label');
                label.textContent = `Команда ${i + 1}:`;
                label.style.display = 'block';
                label.style.marginBottom = '5px';
                label.style.fontWeight = '600';
                
                const input = document.createElement('input');
                input.type = 'text';
                input.placeholder = `Введите название команды ${i + 1}`;
                input.classList.add('team-name-input');
                input.style.width = '100%';
                input.style.padding = '12px';
                input.style.border = '2px solid #dcdde1';
                input.style.borderRadius = '8px';
                input.style.fontSize = '1rem';
                
                inputContainer.appendChild(label);
                inputContainer.appendChild(input);
                teamsInputsDiv.appendChild(inputContainer);
            }
            
            teamsInputContainer.classList.remove('hidden');
            scheduleContainer.classList.add('hidden');
            tournamentStarted = false;
        });
    }

    // Генерация расписания
    if (generateBtn) {
        generateBtn.addEventListener('click', function() {
            const inputs = document.querySelectorAll('.team-name-input');
            teams = Array.from(inputs).map(inp => inp.value.trim()).filter(name => name !== '');
            
            if (teams.length !== parseInt(numTeamsSelect.value)) {
                alert('Заполните все названия команд!');
                return;
            }
            
            // Проверка на уникальность названий
            const uniqueTeams = new Set(teams);
            if (uniqueTeams.size !== teams.length) {
                alert('Названия команд должны быть уникальными!');
                return;
            }
            
            generateRoundRobinMatches();
            renderMatchInputs();
            initializeStandings();
            renderTable();
            scheduleContainer.classList.remove('hidden');
            tournamentStarted = true;
            
            // Прокрутка к расписанию
            scheduleContainer.scrollIntoView({ behavior: 'smooth' });
        });
    }

    function generateRoundRobinMatches() {
        matches = [];
        const n = teams.length;
        
        // Генерируем все пары для кругового турнира
        for (let i = 0; i < n; i++) {
            for (let j = i + 1; j < n; j++) {
                matches.push({ 
                    teamA: i, 
                    teamB: j, 
                    scoreA: null, 
                    scoreB: null,
                    isPlayed: false
                });
            }
        }
        
        // Перемешиваем матчи для случайного порядка отображения
        shuffleArray(matches);
    }

    function renderMatchInputs() {
        matchesInputDiv.innerHTML = `
            <div style="background: #f8f9fa; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
                <h3 style="color: #2c3e50; margin-bottom: 20px;">Введите результаты матчей:</h3>
                <div id="matchesList"></div>
            </div>
        `;
        
        const matchesList = document.getElementById('matchesList');
        
        matches.forEach((match, index) => {
            const matchDiv = document.createElement('div');
            matchDiv.style.cssText = `
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 15px;
                margin-bottom: 10px;
                background: white;
                border-radius: 8px;
                border: 1px solid #e1e8ed;
                transition: all 0.3s ease;
            `;
            matchDiv.id = `match-row-${index}`;
            
            matchDiv.innerHTML = `
                <div style="flex: 1; text-align: right; padding-right: 15px;">
                    <span style="font-weight: 600; color: #2c3e50;">${teams[match.teamA]}</span>
                </div>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <input type="number" 
                           min="0" 
                           class="match-result-input scoreA" 
                           data-match-index="${index}" 
                           placeholder="0"
                           style="width: 70px; text-align: center; font-size: 1.1em; font-weight: bold;">
                    <span style="font-size: 1.2em; font-weight: bold; color: #7f8c8d;">:</span>
                    <input type="number" 
                           min="0" 
                           class="match-result-input scoreB" 
                           data-match-index="${index}" 
                           placeholder="0"
                           style="width: 70px; text-align: center; font-size: 1.1em; font-weight: bold;">
                </div>
                <div style="flex: 1; padding-left: 15px;">
                    <span style="font-weight: 600; color: #2c3e50;">${teams[match.teamB]}</span>
                </div>
                <div id="match-status-${index}" style="margin-left: 15px; min-width: 100px; text-align: center;">
                    <span style="color: #95a5a6; font-style: italic;">Ожидание</span>
                </div>
            `;
            
            matchesList.appendChild(matchDiv);
        });

        // Добавляем обработчики событий на все поля ввода
        document.querySelectorAll('.scoreA, .scoreB').forEach(input => {
            input.addEventListener('input', function() {
                updateMatchResult(this);
            });
            
            // Добавляем обработку потери фокуса для валидации
            input.addEventListener('blur', function() {
                if (this.value === '' || isNaN(parseInt(this.value)) || parseInt(this.value) < 0) {
                    this.value = '';
                }
            });
        });
    }

    function updateMatchResult(input) {
        const matchIndex = parseInt(input.dataset.matchIndex);
        const match = matches[matchIndex];
        
        // Получаем значения обоих полей
        const scoreAInput = document.querySelector(`.scoreA[data-match-index="${matchIndex}"]`);
        const scoreBInput = document.querySelector(`.scoreB[data-match-index="${matchIndex}"]`);
        
        const scoreA = scoreAInput.value === '' ? null : parseInt(scoreAInput.value);
        const scoreB = scoreBInput.value === '' ? null : parseInt(scoreBInput.value);
        
        match.scoreA = scoreA;
        match.scoreB = scoreB;
        
        // Проверяем, заполнены ли оба поля
        const statusDiv = document.getElementById(`match-status-${matchIndex}`);
        const matchRow = document.getElementById(`match-row-${matchIndex}`);
        
        if (scoreA !== null && scoreB !== null) {
            match.isPlayed = true;
            
            // Определяем победителя для подсветки
            if (scoreA > scoreB) {
                statusDiv.innerHTML = `<span style="color: #27ae60; font-weight: bold;">${teams[match.teamA]} выигрывает</span>`;
                matchRow.style.borderLeft = '4px solid #27ae60';
            } else if (scoreB > scoreA) {
                statusDiv.innerHTML = `<span style="color: #27ae60; font-weight: bold;">${teams[match.teamB]} выигрывает</span>`;
                matchRow.style.borderLeft = '4px solid #27ae60';
            } else {
                statusDiv.innerHTML = `<span style="color: #f39c12; font-weight: bold;">Ничья</span>`;
                matchRow.style.borderLeft = '4px solid #f39c12';
            }
            matchRow.style.backgroundColor = '#f8fff8';
        } else {
            match.isPlayed = false;
            statusDiv.innerHTML = `<span style="color: #95a5a6; font-style: italic;">Ожидание</span>`;
            matchRow.style.borderLeft = '1px solid #e1e8ed';
            matchRow.style.backgroundColor = 'white';
        }
        
        // Обновляем турнирную таблицу
        if (tournamentStarted) {
            calculateStandings();
            renderTable();
        }
    }

    function initializeStandings() {
        standings = teams.map((name, index) => ({
            name: name,
            index: index,
            played: 0,
            wins: 0,
            draws: 0,
            losses: 0,
            goalsFor: 0,
            goalsAgainst: 0,
            points: 0,
            place: 0,
            headToHead: {}
        }));
    }

    function calculateStandings() {
        // Сбрасываем статистику
        standings.forEach(team => {
            team.played = 0;
            team.wins = 0;
            team.draws = 0;
            team.losses = 0;
            team.goalsFor = 0;
            team.goalsAgainst = 0;
            team.points = 0;
            team.headToHead = {};
        });

        // Обрабатываем все сыгранные матчи
        matches.forEach(match => {
            if (match.isPlayed && match.scoreA !== null && match.scoreB !== null) {
                const teamA = standings[match.teamA];
                const teamB = standings[match.teamB];

                teamA.played++;
                teamB.played++;
                teamA.goalsFor += match.scoreA;
                teamA.goalsAgainst += match.scoreB;
                teamB.goalsFor += match.scoreB;
                teamB.goalsAgainst += match.scoreA;

                // Определяем результат матча
                if (match.scoreA > match.scoreB) {
                    // Победила команда A
                    teamA.wins++;
                    teamB.losses++;
                    teamA.points += 3;
                    teamA.headToHead[match.teamB] = 'win';
                    teamB.headToHead[match.teamA] = 'loss';
                } else if (match.scoreA < match.scoreB) {
                    // Победила команда B
                    teamB.wins++;
                    teamA.losses++;
                    teamB.points += 3;
                    teamA.headToHead[match.teamB] = 'loss';
                    teamB.headToHead[match.teamA] = 'win';
                } else {
                    // Ничья
                    teamA.draws++;
                    teamB.draws++;
                    teamA.points += 1;
                    teamB.points += 1;
                    teamA.headToHead[match.teamB] = 'draw';
                    teamB.headToHead[match.teamA] = 'draw';
                }
            }
        });

        // Рассчитываем места команд
        calculatePlaces();
    }

    function calculatePlaces() {
        // Создаем копию массива для сортировки
        const sortedStandings = [...standings];
        
        // Сортируем копию согласно правилам турнира
        sortedStandings.sort((a, b) => {
            // 1. По очкам (по убыванию)
            if (a.points !== b.points) {
                return b.points - a.points;
            }
            
            // 2. При равенстве очков - по личным встречам
            const h2hA = a.headToHead[b.index];
            const h2hB = b.headToHead[a.index];
            
            if (h2hA === 'win' && h2hB === 'loss') {
                return -1; // a выше b
            }
            if (h2hA === 'loss' && h2hB === 'win') {
                return 1; // b выше a
            }
            
            // 3. При равенстве в личных встречах - по разнице мячей
            const diffA = a.goalsFor - a.goalsAgainst;
            const diffB = b.goalsFor - b.goalsAgainst;
            
            if (diffA !== diffB) {
                return diffB - diffA;
            }
            
            // 4. При равенстве разницы - по забитым мячам
            if (a.goalsFor !== b.goalsFor) {
                return b.goalsFor - a.goalsFor;
            }
            
            // 5. Если всё равно - по алфавиту
            return a.name.localeCompare(b.name);
        });

        // Присваиваем места в оригинальном массиве
        sortedStandings.forEach((team, index) => {
            const originalTeam = standings.find(t => t.index === team.index);
            if (originalTeam) {
                originalTeam.place = index + 1;
            }
        });
    }

    function renderTable() {
        const n = teams.length;
        
        let html = `
            <div style="overflow-x: auto; margin: 20px 0;">
                <table style="min-width: 100%; border-collapse: collapse; background: white;">
                    <thead>
                        <tr style="background: #34495e; color: white;">
                            <th style="padding: 12px; text-align: center; font-weight: bold;">№</th>
                            <th style="padding: 12px; text-align: left; font-weight: bold; min-width: 150px;">Команда</th>
        `;
        
        // Заголовки для игр
        for (let i = 1; i <= n; i++) {
            html += `<th style="padding: 8px; text-align: center; font-weight: bold;">И${i}</th>`;
        }
        
        html += `
                            <th style="padding: 8px; text-align: center; font-weight: bold; background: #2c3e50;">В</th>
                            <th style="padding: 8px; text-align: center; font-weight: bold; background: #2c3e50;">Н</th>
                            <th style="padding: 8px; text-align: center; font-weight: bold; background: #2c3e50;">П</th>
                            <th style="padding: 8px; text-align: center; font-weight: bold; background: #2c3e50;">ЗМ</th>
                            <th style="padding: 8px; text-align: center; font-weight: bold; background: #2c3e50;">ПМ</th>
                            <th style="padding: 8px; text-align: center; font-weight: bold; background: #2c3e50;">Р</th>
                            <th style="padding: 8px; text-align: center; font-weight: bold; background: #2980b9;">О</th>
                            <th style="padding: 8px; text-align: center; font-weight: bold; background: #e74c3c;">Место</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        // Данные команд в ИСХОДНОМ порядке (как они были введены)
        standings.forEach((team) => {
            const position = team.index + 1; // Исходный номер команды
            html += '<tr style="border-bottom: 1px solid #ecf0f1;">';
            html += `<td style="padding: 10px; text-align: center; font-weight: bold; background: #f8f9fa;">${position}</td>`;
            html += `<td style="padding: 10px; text-align: left; font-weight: 600;">${team.name}</td>`;
            
            // Результаты игр
            for (let j = 0; j < n; j++) {
                if (j === team.index) {
                    // Синий блок для своей команды
                    html += '<td style="background: #3498db; color: white; text-align: center; font-weight: bold;">X</td>';
                } else {
                    // Ищем матч между этими командами
                    const match = matches.find(m => 
                        (m.teamA === team.index && m.teamB === j) || 
                        (m.teamA === j && m.teamB === team.index)
                    );
                    
                    if (match && match.isPlayed && match.scoreA !== null && match.scoreB !== null) {
                        // Определяем счет для текущей команды
                        if (match.teamA === team.index) {
                            // Команда была первой в матче
                            const bgColor = match.scoreA > match.scoreB ? '#d5f5e3' : match.scoreA < match.scoreB ? '#fadbd8' : '#fef9e7';
                            html += `<td style="text-align: center; background: ${bgColor};">
                                <strong>${match.scoreA}:${match.scoreB}</strong>
                            </td>`;
                        } else {
                            // Команда была второй в матче
                            const bgColor = match.scoreB > match.scoreA ? '#d5f5e3' : match.scoreB < match.scoreA ? '#fadbd8' : '#fef9e7';
                            html += `<td style="text-align: center; background: ${bgColor};">
                                <strong>${match.scoreB}:${match.scoreA}</strong>
                            </td>`;
                        }
                    } else {
                        html += '<td style="text-align: center; color: #bdc3c7;">-</td>';
                    }
                }
            }
            
            const goalDifference = team.goalsFor - team.goalsAgainst;
            const placeColor = team.place === 1 ? '#f1c40f' : 
                              team.place === 2 ? '#bdc3c7' : 
                              team.place === 3 ? '#cd7f32' : '#ecf0f1';
            
            html += `
                <td style="text-align: center; font-weight: bold;">${team.wins}</td>
                <td style="text-align: center;">${team.draws}</td>
                <td style="text-align: center;">${team.losses}</td>
                <td style="text-align: center;">${team.goalsFor}</td>
                <td style="text-align: center;">${team.goalsAgainst}</td>
                <td style="text-align: center; font-weight: bold; color: ${goalDifference > 0 ? '#27ae60' : goalDifference < 0 ? '#e74c3c' : '#34495e'};">
                    ${goalDifference > 0 ? '+' : ''}${goalDifference}
                </td>
                <td style="text-align: center; font-size: 1.2em; font-weight: bold; color: #2980b9;">${team.points}</td>
                <td style="text-align: center; font-weight: bold; background: ${placeColor}; color: #2c3e50;">
                    ${team.place || '-'}
                </td>
            `;
            
            html += '</tr>';
        });
        
        html += '</tbody></table></div>';
        
        // Добавляем легенду
        html += `
            <div style="margin-top: 15px; padding: 15px; background: #f8f9fa; border-radius: 8px; font-size: 0.9em;">
                <strong>Легенда:</strong>
                <div style="display: flex; flex-wrap: wrap; gap: 15px; margin-top: 10px;">
                    <span>🟢 Победа</span>
                    <span>🟡 Ничья</span>
                    <span>🔴 Поражение</span>
                    <span>🔵 Своя игра</span>
                </div>
                <div style="margin-top: 5px; color: #7f8c8d;">
                    В - Выигрыши | Н - Ничьи | П - Поражения | ЗМ - Забитые мячи | ПМ - Пропущенные мячи | Р - Разница | О - Очки
                </div>
            </div>
        `;
        
        tableContainer.innerHTML = html;
    }

    // Экспорт в Excel
    if (exportBtn) {
        exportBtn.addEventListener('click', function() {
            if (!tournamentStarted) {
                alert('Сначала создайте турнир и введите результаты!');
                return;
            }
            
            const eventName = document.getElementById('eventName')?.value || 'Турнир';
            const sportType = document.getElementById('sportType')?.value || '';
            const venue = document.getElementById('venue')?.value || '';
            const eventDate = document.getElementById('eventDate')?.value || '';
            
            const n = teams.length;
            const wsData = [];
            
            // Информация о турнире
            wsData.push(['', '', `Название: ${eventName}`, '', '', `Вид спорта: ${sportType}`]);
            wsData.push(['', '', `Место: ${venue}`, '', '', '']);
            wsData.push(['', '', `Дата: ${eventDate}`, '', '', '']);
            wsData.push([]);
            
            // Заголовки таблицы
            const headers = ['№', 'Команда'];
            for (let i = 1; i <= n; i++) {
                headers.push(`И${i}`);
            }
            headers.push('В', 'Н', 'П', 'ЗМ', 'ПМ', 'Р', 'О', 'Место');
            wsData.push(headers);
            
            // Данные команд в исходном порядке
            standings.forEach((team) => {
                const row = [team.index + 1, team.name];
                
                for (let j = 0; j < n; j++) {
                    if (j === team.index) {
                        row.push('X');
                    } else {
                        const match = matches.find(m => 
                            (m.teamA === team.index && m.teamB === j) || 
                            (m.teamA === j && m.teamB === team.index)
                        );
                        
                        if (match && match.isPlayed && match.scoreA !== null && match.scoreB !== null) {
                            if (match.teamA === team.index) {
                                row.push(`${match.scoreA}:${match.scoreB}`);
                            } else {
                                row.push(`${match.scoreB}:${match.scoreA}`);
                            }
                        } else {
                            row.push('-');
                        }
                    }
                }
                
                const goalDifference = team.goalsFor - team.goalsAgainst;
                row.push(team.wins, team.draws, team.losses, team.goalsFor, team.goalsAgainst, goalDifference, team.points, team.place || 0);
                wsData.push(row);
            });
            
            const ws = XLSX.utils.aoa_to_sheet(wsData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Турнирная таблица");
            XLSX.writeFile(wb, `${eventName.replace(/\s+/g, '_')}.xlsx`);
        });
    }

    // Вспомогательная функция для перемешивания массива
    function shuffleArray(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
    }
});