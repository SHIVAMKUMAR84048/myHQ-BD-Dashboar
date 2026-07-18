(function() {
  const isMac = /Mac|iPod|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
  const isWindows = /Win/.test(navigator.platform || navigator.userAgent)

  const applyBlurShield = (opacity = 0.05) => {
    if (!document.body) return
    document.body.style.filter = 'blur(30px)'
    document.body.style.opacity = String(opacity)
  }

  const restoreBody = (delay = 2000) => {
    if (!document.body) return
    setTimeout(() => {
      document.body.style.filter = ''
      document.body.style.opacity = ''
    }, delay)
  }

  const hideBody = () => {
    if (!document.body) return
    document.body.style.visibility = 'hidden'
  }

  const showBody = (delay = 2000) => {
    if (!document.body) return
    setTimeout(() => {
      document.body.style.visibility = 'visible'
    }, delay)
  }

  const warnBlocked = () => {
    console.warn('Screenshot attempt detected and blocked.')
  }

  const blockEvent = (event) => {
    event.preventDefault()
    event.stopPropagation()
    applyBlurShield(0.05)
    restoreBody(2000)
    warnBlocked()
  }

  const isPrintScreenEvent = (event) => {
    return event.key === 'PrintScreen' || event.code === 'PrintScreen'
  }

  const handleKeyDown = (event) => {
    const { key, code, metaKey, ctrlKey, shiftKey, altKey } = event
    const keyLower = key.toLowerCase()
    const cmdKey = metaKey || ctrlKey && isMac

    const isPrtScn = isPrintScreenEvent(event)
    const isCmd = metaKey && isMac
    const isCtrl = ctrlKey && isWindows
    const isWin = metaKey && isWindows

    const macScreenshot = isMac && isCmd && shiftKey && (
      keyLower === '3' ||
      keyLower === '4' ||
      keyLower === '5' ||
      keyLower === '6'
    )

    const macCopyScreenshot = isMac && isCmd && ctrlKey && shiftKey && (
      keyLower === '3' || keyLower === '4'
    )

    const printShortcuts = [
      isPrtScn,
      altKey && isPrtScn,
      isWin && isPrtScn,
      isCtrl && isPrtScn,
      isMac && cmdKey && shiftKey && keyLower === '3',
      isMac && cmdKey && shiftKey && keyLower === '4',
      isMac && cmdKey && shiftKey && keyLower === '5',
      isMac && cmdKey && shiftKey && keyLower === '6',
      isMac && cmdKey && ctrlKey && shiftKey && keyLower === '3',
      isMac && cmdKey && ctrlKey && shiftKey && keyLower === '4',
      isWindows && isWin && shiftKey && keyLower === 's',
      isWindows && isWin && keyLower === 'g',
      isWindows && isCtrl && isPrtScn,
      isWindows && altKey && isPrtScn,
      keyLower === 'p' && (isMac ? metaKey : ctrlKey),
      keyLower === 'p' && shiftKey && (isMac ? metaKey : ctrlKey),
      keyLower === 'f12',
      keyLower === 'i' && shiftKey && (isMac ? metaKey : ctrlKey),
      keyLower === 'j' && shiftKey && (isMac ? metaKey : ctrlKey),
      keyLower === 'u' && (isMac ? metaKey : ctrlKey),
    ]

    if (printShortcuts.some(Boolean)) {
      blockEvent(event)
      return
    }

    if (isPrtScn || (isWin && shiftKey && keyLower === 's')) {
      blockEvent(event)
      return
    }

    if (isMac && cmdKey && shiftKey && keyLower === '5') {
      blockEvent(event)
    }
  }

  const handleKeyUp = (event) => {
    if (isPrintScreenEvent(event)) {
      event.preventDefault()
      event.stopPropagation()
      applyBlurShield(0.05)
      restoreBody(2000)
      warnBlocked()
    }
  }

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      applyBlurShield(0)
    } else {
      restoreBody(1500)
    }
  }

  const handleWindowBlur = () => {
    hideBody()
  }

  const handleWindowFocus = () => {
    showBody(2000)
  }

  document.addEventListener('keydown', handleKeyDown, true)
  document.addEventListener('keyup', handleKeyUp, true)
  document.addEventListener('visibilitychange', handleVisibilityChange, true)
  window.addEventListener('blur', handleWindowBlur, true)
  window.addEventListener('focus', handleWindowFocus, true)
})()
