import { Loader } from '@googlemaps/js-api-loader';

const apiKey = 'AIzaSyDUeQ5qx5kojkQaHv6TtBV3fPwzEc98tro';
export const loader = new Loader({
    apiKey,
    version: 'weekly',
    libraries: ['places'],
    language: 'en'
});

export function initgoogle() {
    return new Promise((resolve, reject) => {
        loader.load().then((res) => {
            resolve(res);
        });
    });
}
const google = initgoogle().then((res) => res);

/**
 * 根据地址获取地理编码数据
 */
export function geocodeAddress(google, address) {
    return new Promise((resolve, reject) => {
        const geocoder = new google.maps.Geocoder();
        geocoder.geocode({ address: address }, (results, status) => {
            if (status === google.maps.GeocoderStatus.OK) {
                resolve(results);
            } else {
                reject(status);
            }
        });
    });
}

/**
 * 搜索地点和检索地点详细信息
 */
export function placesService(google, map, placeId) {
    return new Promise((resolve, reject) => {
        const service = new google.maps.places.PlacesService(map);
        service.getDetails({ placeId }, (results, status) => {
            if (status === 'OK') {
                resolve(results);
            } else {
                reject(status);
            }
        });
    });
}

/**
 * 添加标记
 */
export function addMarker(google, { map, position, title }) {
    return new google.maps.Marker({
        map,
        position,
        title
    });
}
