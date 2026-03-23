const table = document.querySelector('table')
const addButton = table.querySelector('.button.add')
const tableBody = table.querySelector('tbody')

let editMode = false
let editCols = null

const inputRow = table.querySelector('.tr-inputs')
const inputCols = inputRow.querySelectorAll('td input')

calculeTaxes()

// testing
addColumn(['p1', 10, 10, 10])
addColumn(['p2', 20, 10, 0])
addColumn(['p3', 30, 10, 10])


addButton.addEventListener('click', () => {
    let inputs = []
    inputCols.forEach(col => {
        inputs.push(col)
    })
    let isNotSet = inputs.some(input => (input.value == null || input.value == ''))
    if (isNotSet) return false

    if (!editMode) {
        addColumn(inputs.map(input => input.value))
    }

    else {
        const n = inputCols.length
        for (let i = 0; i < n; ++i) {
            editCols[i].innerText = inputs[i].value
        }
        editCols[n].innerText = calculePrixHT(inputs[1].value, inputs[2].value, inputs[3].value)
        calculeTaxes()

        inputRow.classList.remove('edit')

        editMode = false
    }
    
    return true
})

table.querySelector('#tva-percent').addEventListener('input', () => {
    calculeTaxes()
})

function addColumn(entryList) {
    const row = tableBody.insertRow()

    // normal inputs
    entryList.forEach(entry => {
        const cell = row.insertCell()
        let value = parseFloat(entry).toFixed(2)
        if (isNaN(value)) value = entry
        cell.innerText = value
    })
    
    // prix ht
    const cellPrixHT = row.insertCell()
    cellPrixHT.innerText = calculePrixHT(entryList[1], entryList[2], entryList[3]).toFixed(2)

    // delete button
    const cellDelete = row.insertCell()
    const deleteButton = createButton('-', 'delete')
    deleteButton.addEventListener('click', (event) => {
        event.target.closest('tr').remove()
        calculeTaxes()
    })
    cellDelete.appendChild(deleteButton)
    
    // edit button
    const cellEdit = row.insertCell()
    const editButton = createButton('E', 'edit')
    editButton.addEventListener('click', function(event) {
        const tr = event.target.closest('tr')
        const cols = tr.querySelectorAll('td')

        for (let i = 0; i < inputCols.length; ++i) {
            inputCols[i].value = cols[i].innerText
        }

        editMode = true
        editCols = cols

        inputRow.classList.add('edit')
    })
    cellEdit.appendChild(editButton)

    calculeTaxes()
}

function calculeTaxes() {
    const rows = tableBody.querySelectorAll('tr')
    let sum = 0
    rows.forEach(row => {
        const col = row.querySelectorAll('td')
        const ht = col[4].innerText
        sum += parseFloat(ht)
    })
    
    const outputCells = table.querySelectorAll('.tr-outputs')
    const tvaPercent = outputCells[0].querySelector('input').value
    const tva = sum * tvaPercent / 100
    outputCells[0].children[1].innerText = tva.toFixed(2)
    outputCells[1].children[1].innerText = (sum + tva).toFixed(2)
}

function createButton(text, cls) {
    const btn = document.createElement('a')
    btn.classList.add('button', cls)
    btn.setAttribute('href', '#')
    btn.innerText = text

    return btn
}

function calculePrixHT(prix, qte, remise) {
    prix = prix * qte
    return prix - prix * remise / 100
}
