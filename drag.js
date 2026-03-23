const table = document.querySelector('table')
const tbody = table.querySelector('tbody')

// element to grab (free move)
let outerElement = null
// element to drag (inside table)
let innerElement = null

let mouseDownX = 0
let mouseDownY = 0
let mouseDrag = false

document.addEventListener('mousedown', (event) => {
    if (event.button != 0) return

    let target = event.target
    const tag = target.tagName.toLowerCase()
    target = (tag == 'tr' ? target : tag == 'td' ? target.closest('tr') : null)
    
    // exclude output/input rows
    target = ((target && (target.classList.contains('tr-outputs') || target.classList.contains('tr-inputs'))) ? null : target)
    
    if (!target) return

    innerElement = target
    
    // clone and configure outerElement
    addOuterElement(target)

    // configure innerElement
    innerElement.classList.add('inner')

    // mouse clic position
    mouseDownX = event.clientX
    mouseDownY = event.clientY

    mouseDrag = true
})

document.addEventListener('mouseup', () => {
    mouseDrag = false
    if (outerElement) outerElement.remove()
    innerElement.classList.remove('inner')
})

document.addEventListener('mousemove', (event) => {
    if (!mouseDrag) return

    const mouseX = event.clientX - mouseDownX
    let mouseY = event.clientY - mouseDownY
    
    const outerProps = outerElement.getBoundingClientRect()
    const tbodyProps = tbody.getBoundingClientRect()
    const tbodyY = tbodyProps.y
    const tbodyHeight = tbodyProps.height
    
    // if (tbodyY > event.clientY) mouseY = (tbody - mouseDownY) / 2
    // mouseY = Math.min(mouseY, tbodyHeight - event.target.getBoundingClientRect().height / 2)

    outerElement.style.transform = `translate(${mouseX}px, ${mouseY}px)`

    const rows = tbody.rows
    const innerIndex = Array.from(tbody.rows).indexOf(innerElement)
    for (let i = 0; i < rows.length; ++i) {
        if (i == innerIndex) continue

        const row = rows[i]
        const rowProps = row.getBoundingClientRect()
        const rowStartY = rowProps.y
        const rowEndY = rowStartY + rowProps.height
        const outerStartY = outerProps.y
        const outerEndY = outerStartY + outerProps.height
        
        if (isInterSecting(rowStartY, rowEndY, outerStartY, outerEndY)) {
            if (Math.abs(rowStartY - outerStartY) < (rowProps.height / 2)) {
                swapRow(row, i)
            }
        }
    }
})

function swapRow(row, index) {
    const innerIndex = Array.from(tbody.rows).indexOf(innerElement)
    
    const ref = (innerIndex > index ? row : innerElement)
    const tar = (innerIndex > index ? innerElement : row)

    tbody.insertBefore(tar, ref)
}

function isInterSecting(first1, first2, second1, second2){
    return Math.max(first1, first2) > Math.min(second1, second2)
        && Math.min(first1, first2) < Math.max(second1, second2)
}

function addOuterElement(target) {
    // clone target
    outerElement = target.cloneNode(false)
    outerElement.classList.add('outer')
    outerElement.style.background = getStyle(target, 'backgroundColor')
    
    // copy <td> elements styles
    for (let i = 0; i < target.children.length; ++i) {
        const oldTD = target.children[i]
        if(oldTD.querySelector('a')) continue

        const newTD = oldTD.cloneNode(true)

        newTD.style.height = getStyle(oldTD, 'height')
        newTD.style.width = getStyle(oldTD, 'width')
        newTD.style.padding = getStyle(oldTD, 'padding')
        newTD.style.margin = getStyle(oldTD, 'margin')
        newTD.style.background = getStyle(oldTD, 'backgroundColor')

        outerElement.appendChild(newTD)
    }
    console.log(outerElement)
    
    tbody.appendChild(outerElement)

    const targetProps = target.getBoundingClientRect()

    outerElement.style.top = targetProps.y + 'px'
}

function getStyle(target, styleName) {
    const computedStyles = getComputedStyle(target)
    const style = computedStyles[styleName]

    return style
}
