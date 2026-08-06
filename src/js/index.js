import '../scss/main.scss'

const astronautApiUrl = 'http://localhost:8080/api/astronauts'

const navigationLinks = document.querySelectorAll('[data-section]')
const sections = document.querySelectorAll('main > section')
const searchForm = document.querySelector('#search-form')
const searchMessage = document.querySelector('#search-message')
const resultsWrapper = document.querySelector('#results-wrapper')
const searchResults = document.querySelector('#search-results')
const addForm = document.querySelector('#add-form')
const addMessage = document.querySelector('#add-message')

function showSection(sectionId) {
    sections.forEach((section) => {
        section.style.display = section.id === sectionId ? 'block' : 'none'
    })

    navigationLinks.forEach((link) => {
        link.classList.toggle('active', link.dataset.section === sectionId)
    })
}

function showMessage(element, message, type) {
    element.className = `alert alert-${type}`
    element.textContent = message
}

function clearMessage(element) {
    element.className = ''
    element.textContent = ''
}

function addCell(row, value) {
    const cell = document.createElement('td')
    cell.textContent = value
    row.append(cell)
}

function displayAstronauts(astronauts) {
    searchResults.replaceChildren()

    astronauts.forEach((astronaut) => {
        const row = document.createElement('tr')
        addCell(row, astronaut.fullName)
        addCell(row, astronaut.birthDate)
        addCell(row, astronaut.specialization)
        addCell(row, astronaut.missionsCompleted)
        addCell(row, astronaut.active ? 'Active' : 'Inactive')
        searchResults.append(row)
    })

    resultsWrapper.style.display = 'block'
}

navigationLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
        event.preventDefault()
        showSection(link.dataset.section)
    })
})

searchForm.addEventListener('submit', async (event) => {
    event.preventDefault()
    clearMessage(searchMessage)
    resultsWrapper.style.display = 'none'

    const formData = new FormData(searchForm)
    const query = new URLSearchParams({ name: formData.get('name').trim() })

    try {
        const response = await fetch(`${astronautApiUrl}?${query}`, {
            headers: { Accept: 'application/json' }
        })

        if (!response.ok) {
            showMessage(searchMessage, 'The astronaut search failed.', 'danger')
            return
        }

        const astronauts = await response.json()
        if (astronauts.length === 0) {
            showMessage(searchMessage, 'No astronauts were found.', 'warning')
            return
        }

        displayAstronauts(astronauts)
    } catch {
        showMessage(searchMessage, 'The backend could not be reached.', 'danger')
    }
})

addForm.addEventListener('submit', async (event) => {
    event.preventDefault()
    clearMessage(addMessage)

    const formData = new FormData(addForm)
    const astronaut = {
        fullName: formData.get('fullName').trim(),
        birthDate: formData.get('birthDate'),
        missionsCompleted: Number(formData.get('missionsCompleted')),
        salary: Number(formData.get('salary')),
        specialization: formData.get('specialization'),
        active: formData.get('active') === 'on'
    }

    try {
        const response = await fetch(astronautApiUrl, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(astronaut)
        })

        if (!response.ok) {
            showMessage(addMessage, 'The astronaut was not added. Check the entered values.', 'danger')
            return
        }

        const addedAstronaut = await response.json()
        addForm.reset()
        showMessage(addMessage, `${addedAstronaut.fullName} was added successfully.`, 'success')
    } catch {
        showMessage(addMessage, 'The backend could not be reached. Your input has been kept.', 'danger')
    }
})
