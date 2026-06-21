export function bubbleSort(arr) {
  const steps = []
  const a = [...arr]
  const n = a.length

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      steps.push({ array: [...a], comparing: [j, j + 1], sorted: getSorted(n, i) })
      if (a[j] > a[j + 1]) {
        ;[a[j], a[j + 1]] = [a[j + 1], a[j]]
        steps.push({ array: [...a], swapped: [j, j + 1], sorted: getSorted(n, i) })
      }
    }
  }
  steps.push({ array: [...a], sorted: Array.from({ length: n }, (_, i) => i) })
  return steps
}

export function selectionSort(arr) {
  const steps = []
  const a = [...arr]
  const n = a.length

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i
    for (let j = i + 1; j < n; j++) {
      steps.push({ array: [...a], comparing: [minIdx, j], sorted: Array.from({ length: i }, (_, k) => k) })
      if (a[j] < a[minIdx]) minIdx = j
    }
    if (minIdx !== i) {
      ;[a[i], a[minIdx]] = [a[minIdx], a[i]]
      steps.push({ array: [...a], swapped: [i, minIdx], sorted: Array.from({ length: i }, (_, k) => k) })
    }
  }
  steps.push({ array: [...a], sorted: Array.from({ length: n }, (_, i) => i) })
  return steps
}

export function insertionSort(arr) {
  const steps = []
  const a = [...arr]
  const n = a.length

  for (let i = 1; i < n; i++) {
    let j = i
    while (j > 0 && a[j - 1] > a[j]) {
      steps.push({ array: [...a], comparing: [j - 1, j], sorted: [] })
      ;[a[j - 1], a[j]] = [a[j], a[j - 1]]
      steps.push({ array: [...a], swapped: [j - 1, j], sorted: [] })
      j--
    }
  }
  steps.push({ array: [...a], sorted: Array.from({ length: n }, (_, i) => i) })
  return steps
}

export function mergeSort(arr) {
  const steps = []
  const a = [...arr]

  function merge(left, right, startIdx) {
    const result = []
    let i = 0, j = 0

    while (i < left.length && j < right.length) {
      steps.push({ array: [...a], comparing: [startIdx + i, startIdx + left.length + j], sorted: [] })
      if (left[i] <= right[j]) {
        result.push(left[i++])
      } else {
        result.push(right[j++])
      }
    }

    while (i < left.length) result.push(left[i++])
    while (j < right.length) result.push(right[j++])

    for (let k = 0; k < result.length; k++) {
      a[startIdx + k] = result[k]
    }
    steps.push({ array: [...a], swapped: Array.from({ length: result.length }, (_, k) => startIdx + k), sorted: [] })

    return result
  }

  function sort(subArr, startIdx) {
    if (subArr.length <= 1) return subArr
    const mid = Math.floor(subArr.length / 2)
    const left = sort(subArr.slice(0, mid), startIdx)
    const right = sort(subArr.slice(mid), startIdx + mid)
    return merge(left, right, startIdx)
  }

  sort(a, 0)
  steps.push({ array: [...a], sorted: Array.from({ length: a.length }, (_, i) => i) })
  return steps
}

export function quickSort(arr) {
  const steps = []
  const a = [...arr]

  function partition(low, high) {
    const pivot = a[high]
    let i = low - 1

    for (let j = low; j < high; j++) {
      steps.push({ array: [...a], comparing: [j, high], pivot: high, sorted: [] })
      if (a[j] < pivot) {
        i++
        ;[a[i], a[j]] = [a[j], a[i]]
        steps.push({ array: [...a], swapped: [i, j], pivot: high, sorted: [] })
      }
    }
    ;[a[i + 1], a[high]] = [a[high], a[i + 1]]
    steps.push({ array: [...a], swapped: [i + 1, high], sorted: [] })
    return i + 1
  }

  function sort(low, high) {
    if (low < high) {
      const pi = partition(low, high)
      sort(low, pi - 1)
      sort(pi + 1, high)
    }
  }

  sort(0, a.length - 1)
  steps.push({ array: [...a], sorted: Array.from({ length: a.length }, (_, i) => i) })
  return steps
}

function getSorted(n, outerIdx) {
  return Array.from({ length: outerIdx }, (_, i) => n - 1 - i)
}
