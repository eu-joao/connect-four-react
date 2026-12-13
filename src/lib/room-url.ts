const loopbackHosts = new Set(['localhost', '127.0.0.1', '::1'])

export function createRoomUrl(code: string, localAddresses: string[]) {
  const url = new URL(window.location.href)
  if (loopbackHosts.has(url.hostname) && localAddresses.length > 0) {
    url.hostname = localAddresses[0]
  }
  url.search = ''
  url.hash = ''
  url.searchParams.set('room', code)
  return url.toString()
}
