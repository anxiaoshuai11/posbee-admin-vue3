let env = 'development'
let baseUrl = null

if (location.hostname.includes('fronteats.com')) {
    env = 'prod'
    baseUrl = 'https://api.posbee.app/'
} else if (location.hostname.includes('18.217.185.54')) {
    env = 'dev'
    baseUrl = 'http://18.217.185.54:7000/'
} else if (location.hostname.includes('18.191.101.133')) {
    env = 'test'
    baseUrl = 'http://18.191.101.133:7000/'
} else if (location.hostname.includes('18.223.78.110')) {
    env = 'pre'
    baseUrl = 'http://18.223.78.110:7000/'
} else {
    env = 'development'
    baseUrl = 'https://api.posbee.app/'
}

export default { env, baseUrl }
