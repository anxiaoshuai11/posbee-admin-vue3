<template>
    <Modal v-model="visible" size="lg" :title="$t('detailAddress')" @cancel="visible = false" :confirm-text="$t('confirmBtn')" @confirm="handleConfirm">
        <b-row>
            <b-col cols="12">
                <b-form-group :label="$t('detailAddress')" label-for="address">
                    <GmapAutocomplete id="pac-input" @place_changed="setPlace" v-model="merAddress" pac-container="pac-container" @keyup.enter="onKeyup" :placeholder="$t('enterAddress')" />
                </b-form-group>
            </b-col>
        </b-row>
        <b-row>
            <b-col cols="12">
                <GmapMap id="map" :center="center" :zoom="14" ref="mapRef" :options="{ mapTypeControl: false }">
                    <GmapMarker :position="center"></GmapMarker>
                </GmapMap>
            </b-col>
        </b-row>
    </Modal>
</template>
<script>
import { gmapApi } from 'vue2-google-maps';
import axios from 'axios';

export default {
    props: {
        address: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            visible: false,
            center: { lat: 40.71643, lng: -74.00666 },
            currentPlace: '',
            map: null,
            lnglat: { lat: 40.71643, lng: -74.00666 }
        };
    },
    computed: {
        google: gmapApi,
        merAddress: {
            get() {
                return this.address;
            },
            set(v) {}
        }
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                this.$nextTick(() => {
                    this.initMap(() => {
                        if (this.address) {
                            this.getGeocoder(this.address);
                        }
                    });
                });
            } else {
                let pacContainer = document.getElementsByClassName('pac-container');
                Object.values(pacContainer).forEach((el) => {
                    el.style.zIndex = '-999';
                    el.style.display = 'none';
                });
                Object.assign(this.$data, this.$options.data());
            }
        }
    },
    methods: {
        initMap(callback) {
            this.$refs.mapRef.$mapPromise.then((map) => {
                this.map = map;
                const input = document.getElementById('pac-input');
                setTimeout(() => {
                    input.addEventListener('input', function () {
                        let pacContainer = document.getElementsByClassName('pac-container pac-logo');
                        Object.values(pacContainer).forEach((el) => {
                            el.textContent === '' ? '' : (el.style.zIndex = '10000');
                        });
                    });
                }, 10);
                const searchBox = new this.google.maps.places.SearchBox(input);
                searchBox.addListener('places_changed', () => {
                    const places = searchBox.getPlaces();
                    if (places.length == 0) {
                        return;
                    }
                    this.currentPlace = places[0];
                    const marker = new this.google.maps.Marker({
                        map: this.map,
                        anchorPoint: new this.google.maps.Point(0, -29)
                    });
                    marker.setVisible(false);

                    places.forEach((place) => {
                        if (!place.geometry || !place.geometry.location) {
                            return;
                        }

                        if (place.geometry.viewport) {
                            this.map.fitBounds(JSON.parse(JSON.stringify(place.geometry.viewport)));
                        } else {
                            this.map.setCenter(JSON.parse(JSON.stringify(place.geometry.location)));
                            this.map.setZoom(17);
                        }
                        marker.setPosition(JSON.parse(JSON.stringify(place.geometry.location)));
                        this.lnglat = JSON.parse(JSON.stringify(place.geometry.location));
                        marker.setVisible(true);
                    });
                });
                callback && callback();
            });
        },
        setPlace(place) {
            this.currentPlace = place;
        },
        getGeocoder(address) {
            return new Promise((resolve, reject) => {
                let geocoder = new this.google.maps.Geocoder();
                geocoder.geocode({ address: address }).then((response, status) => {
                    if (response) {
                        const marker = new this.google.maps.Marker({
                            map: this.map,
                            anchorPoint: new this.google.maps.Point(0, -29)
                        });
                        marker.setVisible(false);
                        this.map.setCenter(JSON.parse(JSON.stringify(response.results[0].geometry.location)));
                        this.map.setZoom(17);
                        marker.setPosition(JSON.parse(JSON.stringify(response.results[0].geometry.location)));
                        this.lnglat = JSON.parse(JSON.stringify(response.results[0].geometry.location));
                        marker.setVisible(true);
                        resolve();
                    } else {
                        reject();
                    }
                });
            });
        },
        async handleConfirm() {
            let input = document.getElementById('pac-input');
            this.currentPlace = this.currentPlace ? this.currentPlace : input.value;
            //需要更新一下地址对应的经纬度
            await this.getGeocoder(input.value);
            let geocoder = new this.google.maps.Geocoder();
            let obj = {};
            // 使用Geocoder进行逆地理编码
            geocoder.geocode({ location: this.lnglat }, async (results, status) => {
                if (status === 'OK' && results[0]) {
                    let location = {
                        lat: results[0].geometry.location.lat(),
                        lng: results[0].geometry.location.lng()
                    };
                    //根据经纬度获取时区信息
                    const apiKey = 'AIzaSyDUeQ5qx5kojkQaHv6TtBV3fPwzEc98tro';
                    const timestamp = Math.floor(Date.now() / 1000);
                    const url = `https://maps.googleapis.com/maps/api/timezone/json?location=${location.lat},${location.lng}&timestamp=${timestamp}&key=${apiKey}`;
                    const res = await axios.get(url, { timeout: 5000 });
                    const timeZoneId = res.data?.timeZoneId;
                    if (timeZoneId) {
                        obj.timeZoneId = timeZoneId;
                    }

                    // 输出结果
                    let city, state, zipCode;
                    // 解析地址组件
                    for (let i = 0; i < results[0].address_components.length; i++) {
                        let component = results[0].address_components[i];
                        // 获取城市
                        if (component.types.indexOf('locality') !== -1) {
                            city = component.long_name;
                        }
                        // 获取州
                        if (component.types.indexOf('administrative_area_level_1') !== -1) {
                            state = component.short_name;
                        }
                        // 获取邮政编码
                        if (component.types.indexOf('postal_code') !== -1) {
                            zipCode = component.long_name;
                        }
                    }
                    //如果locality没有值，就取sublocality_level_1，administrative_area_level_2
                    if (!city) {
                        city = this.getCity(results[0].address_components);
                    }
                    // 打印获取到的信息
                    obj.city = city;
                    obj.state = state;
                    obj.zipCode = zipCode;
                }
                this.$emit('handleConfirm', {
                    ...obj,
                    address: this.currentPlace.formatted_address ? this.currentPlace.formatted_address : this.currentPlace,
                    longitude: this.lnglat.lng,
                    latitude: this.lnglat.lat
                });
            });
        },
        getCity(components) {
            const find = (type) => components.find((item) => item.types.includes(type))?.long_name;
            return find('sublocality_level_1') || find('administrative_area_level_2');
        },
        onKeyup(val) {
            this.initMap();
        }
    }
};
</script>
<style lang="scss" scoped>
#map {
    width: 100%;
    height: 30rem;
}

#pac-input {
    width: 100%;
    height: 3rem;
    outline: #0a0;
}

.pac-container {
    z-index: 10000 !important;
    border: 10px solid #0a0 !important;
}

::v-deep .pac-logo {
    z-index: 10000 !important;
    border: 10px solid #0a0 !important;
}
</style>
