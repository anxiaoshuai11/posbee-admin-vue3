<template>
    <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28">
        <!-- 起送价 -->
        <LineTitle title="起送价"></LineTitle>
        <b-form-input class="input-group-merge w-220 mt-2" type="number" v-model="price" :placeholder="$t('duration')" />
        <!-- 配送范围最大距离 -->
        <LineTitle title="配送范围最大距离" class="mt-2"></LineTitle>
        <b-input-group :append="$t('minutes')" class="input-group-merge w-220 mt-2">
            <b-form-input type="number" v-model="miles" :placeholder="$t('duration')" />
        </b-input-group>
        <!-- 配送范围 -->
        <LineTitle title="配送范围" class="mt-2"></LineTitle>
        <div class="d-flex justify-content-start align-content-center flex-wrap">
            <div class="w-560 mt-2">
                <l-map :zoom="zoom" :center="center">
                    <l-tile-layer :url="url" />
                    <l-marker :lat-lng="markerLatLng" />
                    <l-circle :lat-lng="circle.center" :radius="circle.radius" :color="circle.color" />
                </l-map>
            </div>
            <div class="mt-2 ml-8 rangewrap p-lg-20 p-md-24 p-sm-20 p-xs-20">
                <div class="d-sm-flex align-items-center justify-content-between">
                    <div class="d-flex align-items-center">
                        <div class="color333 font-weight-bolder">配送范围({{ scopeItems.length }})</div>
                    </div>
                    <div class="mt-xs-12 ml-16 ml-xs-0">
                        <b-button class="w-120 mt-xs-12" @click="dialogVisible = true" variant="primary">{{ $t('add')
                        }}</b-button>
                    </div>
                </div>
                <div class="mt-1">
                    <div v-for="(item, index) in scopeItems" :key="index">
                        <ScopeItem :text="item.aaa"></ScopeItem>
                    </div>
                </div>
            </div>
        </div>
        <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>

        <!-- dialog -->
        <el-dialog title="配送范围" :visible.sync="dialogVisible" width="60%" :before-close="handleClose">
            <div class="d-flex justify-content-start align-content-center flex-wrap">
                <div style="width:60rem;height:600px">
                    <l-map :zoom="zoom" :center="center">
                        <l-tile-layer :url="url" />
                        <l-marker :lat-lng="markerLatLng" />
                        <l-circle :lat-lng="circle.center" :radius="circle.radius" :color="circle.color" />
                    </l-map>
                </div>
                <div class="ml-8 p-lg-20 p-md-24 p-sm-20 p-xs-20">
                    <LineTitle title="配送范围" class="mt-2"></LineTitle>
                    <b-input-group :append="$t('minutes')" class="input-group-merge w-220 mt-2">
                        <b-form-input type="number" v-model="miles" :placeholder="$t('duration')" />
                    </b-input-group>
                    <LineTitle title="配送范围" class="mt-2"></LineTitle>
                    <b-input-group :append="$t('minutes')" class="input-group-merge w-220 mt-2">
                        <b-form-input type="number" v-model="miles" :placeholder="$t('duration')" />
                    </b-input-group>
                    <LineTitle title="配送范围" class="mt-2"></LineTitle>
                    <b-input-group :append="$t('minutes')" class="input-group-merge w-220 mt-2">
                        <b-form-input type="number" v-model="miles" :placeholder="$t('duration')" />
                    </b-input-group>
                </div>
            </div>
            <span slot="footer" class="dialog-footer">
                <el-button @click="dialogVisible = false">取 消</el-button>
                <el-button type="primary" @click="dialogVisible = false">确 定</el-button>
            </span>
        </el-dialog>
    </div>
</template>
<script>
/* eslint-disable global-require */
import BCardCode from '@core/components/b-card-code/BCardCode.vue'
import { LMap, LTileLayer, LMarker, LCircle } from 'vue2-leaflet'
import { Icon } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import ScopeItem from "./scopeItem.vue"

// eslint-disable-next-line no-underscore-dangle
delete Icon.Default.prototype._getIconUrl
Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
    iconUrl: require('leaflet/dist/images/marker-icon.png'),
    shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
})
/* eslint-disable global-require */

export default {
    components: {
        LMap,
        LTileLayer,
        LMarker,
        BCardCode,
        LCircle,
        ScopeItem
    },
    data() {
        return {
            scopeItems: [
                { aaa: "3公里/30分钟/$1.00" },
                { aaa: "4公里/30分钟/$1.00" },
                { aaa: "5公里/30分钟/$1.00" },
            ],

            url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
            zoom: 10,
            center: [12, 1.319482],
            markerLatLng: [12, 1.319482],
            circle: {
                center: [12, 1.319482],
                radius: 6500,
                color: '#EA5455',
            },
            price: '$10',
            miles: 10,
            num: 3,
            dialogVisible: false
        }
    },
    methods: {
        saveIntervalBtn(){},
        handleClose(done) {
            this.$confirm('确认关闭？')
                .then(_ => {
                    done();
                })
                .catch(_ => { });
        }
    }
}
</script>

<style lang="scss" scoped>
// .vue2leaflet-map {
//     &.leaflet-container {
//         height: 350px;
//     }
// }

.rangewrap {
    width: 28rem;
    height: 350px;
    background-color: #f4f4f4;
    overflow-y: scroll;
}
</style>