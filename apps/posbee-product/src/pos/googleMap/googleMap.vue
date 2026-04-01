<template>
    <div class="google-map-page">
        <NavBar ref="navBar" :title="$t('addressDetails')"></NavBar>
        <div id="map" class="map-container" :style="{ height: height + 'px' }"></div>
    </div>
</template>

<script>
import NavBar from '@/components/NavBar/NavBar.vue';
import { Loader } from '@googlemaps/js-api-loader';
const loader = new Loader({
    // google服务的KEY
    apiKey: 'AIzaSyDUeQ5qx5kojkQaHv6TtBV3fPwzEc98tro',
    version: 'weekly',
    libraries: ['places'],
    language: 'en'
});
let service = undefined;
let geocoder = undefined;

export default {
    components: {
        NavBar
    },
    data() {
        return {
            gooleInfo: {},
            height: 0,
            location: {},
            google: null,
            map: null,
            marker: null
        };
    },
    async mounted() {
        window.addEventListener('resize', this.updateMapHeight);
        await this.updateMapHeight();
        const option = this.$route.query;
        // this.location = JSON.parse(option.goole)
        this.location = JSON.parse(localStorage.getItem('MarkerLocation'));
        this.initData(option);
    },
    beforeUnmount() {
        window.removeEventListener('resize', this.updateMapHeight);
    },
    methods: {
        updateMapHeight() {
            return new Promise((resolve) => {
                this.$nextTick(() => {
                    requestAnimationFrame(() => {
                        const navEl = this.$refs.navBar?.$el;
                        const navH = navEl?.offsetHeight ?? 56;
                        this.height = Math.max(0, window.innerHeight - navH);
                        if (this.map && this.google?.maps?.event) {
                            this.google.maps.event.trigger(this.map, 'resize');
                        }
                        resolve();
                    });
                });
            });
        },
        // 初始化数据
        async initData(option) {
            await this.initMap();
            // 如果有对坐标进行修改,不再获取地址坐标
            if (this.location) {
                return;
            }
            if (option.placeId) {
                await this.disposeParam(option.placeId);
            }
            if (option.address) {
                await this.searchGeocode(option.address);
            }
        },
        /** 初始化地图 */
        async initMap() {
            try {
                this.google = await loader.load();
                const google = this.google;
                this.map = new google.maps.Map(document.getElementById('map'), {
                    // 地图打开时的中心点位，根据自己需求自行更改
                    center: this.location,
                    // 地图缩放参数
                    zoom: 15,
                    // 最大缩放参数
                    maxZoom: 18,
                    // 最小缩放参数
                    minZoom: 4,
                    // 禁用默认UI
                    disableDefaultUI: true
                });
                const vm = this;
                this.createMaker(this.location);
                this.map.addListener('click', function (marker) {
                    vm.clearMarker();
                    const location = {
                        lat: marker.latLng.lat(),
                        lng: marker.latLng.lng()
                    };
                    vm.createMaker(location);
                });
                // 搜索地点和检索地点详细信息 参考文档：https://developers.google.com/maps/documentation/javascript/reference/places-service?hl=en
                service = new google.maps.places.PlacesService(this.map);
                // 对请求进行地理编码 参考文档：https://developers.google.com/maps/documentation/javascript/reference/geocoder?hl=en
                geocoder = new google.maps.Geocoder();
                this.updateMapHeight();
            } catch (e) {
                //TODO handle the exception
                console.log('初始化地图失败');
            }
        },
        /** 处理地址信息 */
        disposeParam(placeId) {
            // 搜索地点和检索地点详细信息
            service.getDetails({ placeId }, (event, status) => {
                if (status === 'OK') {
                    let { location } = event.geometry;
                    this.location = {
                        lat: location.lat(),
                        lng: location.lng()
                    };
                    this.map.setCenter(this.location); // 设置新的中心点
                    this.map.panTo(this.location); // 平滑移动地图到新的中心点
                    this.createMaker(this.location);
                }
            });
        },
        /** 获取详细地址的经纬度 */
        searchGeocode(address) {
            // 对请求进行地理编码
            geocoder.geocode({ address }, (event, status) => {
                if (status == 'OK') {
                    let [{ geometry, place_id }] = event;
                    let { location } = geometry;
                    this.location = {
                        lat: location.lat(),
                        lng: location.lng()
                    };
                    this.map.setCenter(this.location); // 设置新的中心点
                    this.map.panTo(this.location); // 平滑移动地图到新的中心点
                    this.createMaker(this.location);
                    // this.disposeParam(place_id)
                }
            });
        },
        // 创建指示点 传入需要创建坐标的经纬度 第二个参数为指示点显示名称默认当前位置
        createMaker(location, title = '当前位置') {
            const google = this.google;
            this.marker = new google.maps.Marker({
                position: location,
                map: this.map,
                title
            });
            // 保存修改的坐标
            localStorage.setItem('MarkerLocation', JSON.stringify(location));
        },
        clearMarker() {
            this.marker.setMap(null);
            this.marker = null;
        }
    }
};
</script>

<style lang="scss">
.google-map-page {
    width: 100%;
    min-height: 100vh;
}

.map-container {
    width: 100%;
}
</style>
