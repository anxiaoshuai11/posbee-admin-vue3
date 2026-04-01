<template>
    <div class="addressDetails">
        <NavBar :title="$t('addressDetails')">
            <template #right v-if="id">
                <div class="delete" @click="deleteAddres">{{ $t('delete') }}</div>
            </template>
        </NavBar>
        <!-- 地图（H5 用 div，避免与原生 <map> 图片热区标签冲突） -->
        <div class="mapbox">
            <div id="map" class="map-canvas" role="application" aria-label="map" @click="mapClick"></div>
            <button type="button" class="mapWrp-btn" @click="mapClick">Adjust Pin</button>
        </div>
        <div class="content">
            <div class="content--title">{{ fromData.mapTitle }}</div>
            <span class="content--address">{{ fromData.mapDetail }}</span>
        </div>
        <div class="newcontent">
            <VeeForm ref="uForm" as="div" :validation-schema="schema">
                <div>
                    <MyInput :label="$t('streetOrBuilding')" :placeholder="$t('streetOrBuilding')" v-model="fromData.floor"></MyInput>
                </div>
                <div>
                    <MyInput :label="$t('companyOrCommunity')" :placeholder="$t('companyOrCommunity')" v-model="fromData.buildingName"></MyInput>
                </div>
                <VeeField name="consigneeName" v-model="fromData.consigneeName" v-slot="{}">
                    <MyInput :label="$t('recipient')" :placeholder="$t('enterRecipient')" v-model="fromData.consigneeName"></MyInput>
                </VeeField>
                <VeeField name="consigneeMobile" v-model="fromData.consigneeMobile" v-slot="{}">
                    <MyInput :label="$t('addressContact')" mode="mobile" :placeholder="$t('inputPhoneNumber')" v-model="fromData.consigneeMobile"></MyInput>
                </VeeField>
                <div>
                    <MyInput :label="$t('takeoutRemarks')" :placeholder="$t('takeoutRemarks')" v-model="fromData.remark"></MyInput>
                </div>
            </VeeForm>
            <div class="checkbox">
                <span class="default">{{ $t('setDefault') }}</span>
                <span class="checkbox-toggle">
                    <input
                        type="checkbox"
                        class="checkbox-native"
                        :checked="fromData.isDefault.length > 0"
                        @change="fromData.isDefault = $event.target.checked ? [''] : []"
                    />
                    <span class="checkbox-face" aria-hidden="true"></span>
                </span>
            </div>
        </div>
        <div class="footer">
            <button type="button" class="submit" @click="onSubmit">{{ $t('save') }}</button>
        </div>
        <DeleteModal ref="DeleteModal" @confirm="removeAddress"></DeleteModal>
        <!-- 登录信息超时弹窗 -->
        <LoginTimeoutModal />
    </div>
</template>

<script>
import { address_create, address_update, address_remove, get_address_detail } from '@/api/modules/address.js';
import DeleteModal from '@/pos/address/components/DeleteModal.vue';
import NavBar from '@/components/NavBar/NavBar.vue';
import LoginTimeoutModal from '@/components/LoginTimeoutModal/LoginTimeoutModal.vue';
import MyInput from '@/components/MyInput/MyInput.vue';
import { yup, toTypedSchema } from '@/utils/formValidation.js';
import { addMarker, initgoogle, placesService } from '@/utils/googleMap';
import { useMainStore } from '@/store'
import { useAddressStore } from '@/store/address'
export default {
    components: {
        DeleteModal,
        NavBar,
        LoginTimeoutModal,
        MyInput
    },
    data() {
        return {
            schema: toTypedSchema(
                yup.object({
                    consigneeName: yup.string().required(this.$t('enterRecipient')),
                    consigneeMobile: yup.string().required(this.$t('enterContact'))
                })
            ),
            // 表单数据
            fromData: {
                // 街道/房号/楼层
                floor: '',
                // 企业名称或建筑物名称
                buildingName: '',
                // 收货人手机号
                consigneeMobile: '',
                // 收货人
                consigneeName: '',
                // 备注
                remark: '',
                // 是否默认
                isDefault: [],
                // placeid 用于获取经纬度
                mapCoordinates: '',
                // 地址位置详情
                mapDetail: '',
                // 地址标题
                mapTitle: ''
            },
            id: 0,
            // 地址信息
            gooleInfo: {},
            // 经纬度
            location: { lat: 0, lng: 0 },
            map: null,
            google: null,
            pageStatus: null,
            pages: null
        };
    },
    computed: {
        isLogin() { return useMainStore().isLogin },
        deliveryAddress() { return useMainStore().deliveryAddress },
        orderMode() { return useMainStore().orderMode }
    },
    activated() {
        const parsed = this.parseStorageJson('MarkerLocation');
        if (parsed && this.isPlainLatLng(parsed)) {
            this.location = { lat: Number(parsed.lat), lng: Number(parsed.lng) };
        }
        this.initMap();
    },
    mounted() {
        const q = this.$route.query;
        const goole = this.parseStorageJson('goole');
        if (goole && goole.geometry) {
            this.gooleInfo = goole;
            this.fromData.mapDetail = goole.formatted_address;
            this.fromData.mapTitle = goole.name;
            this.location = this.disposeLocation(goole.geometry.location);
            this.fromData.mapCoordinates = goole.place_id;
        }
        this.pages = q.page;
        if (q.id != null && q.id !== '') {
            this.id = q.id;
            this.getAddresDetail();
        } else {
            this.initMap();
        }
    },
    beforeUnmount() {
        localStorage.removeItem('MarkerLocation');
        localStorage.removeItem('goole');
    },
    methods: {
        setDeliveryAddress(...args) { return useAddressStore().setDeliveryAddress(...args) },
        parseStorageJson(key) {
            try {
                const raw = localStorage.getItem(key);
                if (raw == null || raw === '') return null;
                return JSON.parse(raw);
            } catch (e) {
                return null;
            }
        },
        isPlainLatLng(o) {
            return o && typeof o === 'object' && Number.isFinite(Number(o.lat)) && Number.isFinite(Number(o.lng));
        },
        centerLiteral() {
            return this.disposeLocation(this.location);
        },
        /** 初始化地图 */
        async initMap() {
            const el = document.getElementById('map');
            if (!el) return;
            try {
                const google = await initgoogle();
                this.google = google;
                const center = this.centerLiteral();
                const map = new google.maps.Map(el, {
                    center,
                    zoom: 15,
                    maxZoom: 16,
                    minZoom: 4,
                    disableDefaultUI: true
                });
                this.map = map;
                addMarker(google, { map, position: center, title: '当前位置' });
            } catch (e) {
                console.log('初始化地图失败');
            }
        },
        /** 处理地址信息 */
        async disposeParam(placeId) {
            if (placeId == null || placeId === '') return;
            if (!this.map || !this.google) {
                await this.initMap();
            }
            if (!this.map || !this.google) return;
            const { geometry } = await placesService(this.google, this.map, placeId);
            this.location = this.disposeLocation(geometry.location);
            await this.initMap();
        },
        /** 提交数据 */
        async onSubmit() {
            const { valid, errors } = await this.$refs.uForm.validate();
            if (!valid) {
                const first = Object.values(errors || {}).find((m) => m);
                this.$toast(first || this.$t('enterRecipient'));
                return;
            }
            this.$gtagFun('type_SaveNewAddress');
            const { isDefault, ...data } = this.fromData;
            data.isDefault = this.fromData.isDefault.length;
            if (!this.isLogin) {
                this.setDeliveryAddress(data);
                const steps = Math.min(Math.max(Number(this.pages) || 1, 1), 10);
                if (typeof window !== 'undefined' && window.history.length > steps) {
                    this.$router.go(-steps);
                } else {
                    this.$router.go(-1);
                }
                return;
            }
            this.id ? this.updataAddres(data) : this.setAddress(data);
        },
        mapClick() {
            this.$router.push({
                path: '/pos/googleMap/googleMap',
                query: {
                    address: this.fromData.mapDetail
                }
            });
        },
        /** 保存地址 */
        async setAddress(data) {
            try {
                const res = await address_create(data);
                if (res.code == 200) {
                    this.$toast(this.$t('saveSuccessful'));
                    setTimeout(() => {
                        this.$router.go(-2);
                    }, 500);
                }
            } catch (e) {
                console.log('保存地址失败');
            }
        },
        /** 更新地址 */
        async updataAddres(data) {
            try {
                const res = await address_update({
                    id: this.id,
                    ...data
                });
                // 如果修改的地址与当前选中的地址相同就同步修改当前选中的数据
                if (this.deliveryAddress.id == this.id) {
                    this.setDeliveryAddress({
                        id: this.id,
                        ...data
                    });
                }
                if (res.code == 200) {
                    if (data.isDefault) {
                        this.setDeliveryAddress(data);
                    }
                    this.$toast(this.$t('updateSuccess'));
                    setTimeout(() => {
                        // this.historyBack();
                        this.$router.back();
                    }, 500);
                }
            } catch (e) {
                //TODO handle the exception
                console.log('更新地址失败');
            }
        },
        /** 获取地址详情 */
        async getAddresDetail() {
            try {
                const res = await get_address_detail(this.id);
                this.fromData = {
                    ...res.data
                };
                res.data.isDefault ? (this.fromData.isDefault = ['']) : (this.fromData.isDefault = []);
                await this.initMap();
                await this.disposeParam(res.data.mapCoordinates);
            } catch (e) {
                console.log('获取地址详情失败');
            }
        },
        /** 删除地址 */
        async removeAddress() {
            try {
                const res = await address_remove(this.id);
                // 如果删除的地址与当前选中的地址相同就同步删除当前选中的数据
                if (this.deliveryAddress.id == this.id) {
                    this.setDeliveryAddress({});
                }
                this.$toast(this.$t('deletionSuccessful'));
                setTimeout(() => {
                    // this.historyBack();
                    this.$router.back();
                }, 1500);
            } catch (e) {
                //TODO handle the exception
                console.log('删除地址失败');
            }
        },
        /** 点击删除按钮触发 */
        deleteAddres() {
            this.$refs['DeleteModal'].visible = true;
        },
        /** 处理经纬度（兼容函数或普通对象） */
        disposeLocation(location) {
            if (!location) {
                return { lat: 0, lng: 0 };
            }
            if (typeof location.lat === 'function') {
                return { lat: location.lat(), lng: location.lng() };
            }
            return {
                lat: Number(location.lat) || 0,
                lng: Number(location.lng) || 0
            };
        }
    }
};
</script>

<style lang="scss" scoped>
page {
    background-color: #f5f5f8;
}
#map.map-canvas {
    width: 100%;
    height: 140px;
}

.addressDetails {
    padding-bottom: 100px;
}

.delete {
    color: #ff3a3a;
    font-weight: 400;
    font-size: 14px;
    line-height: 20px;
    padding-right: 16px;
}

.mapbox {
    position: relative;
    width: 100%;

    .mapWrp-btn {
        width: fit-content;
        padding: 0 12px;
        height: 29px;
        background-color: #7469f4;
        display: flex;
        justify-content: center;
        align-items: center;
        color: #ffffff;
        border-radius: 16px;
        font-weight: bold;
        position: absolute;
        bottom: 10px;
        left: 50%;
        transform: translateX(-50%);
    }
}

.newcontent {
    padding: 16px 10px;
    .container {
        margin-bottom: 10px;
        background-color: #ffffff;
    }
    .checkbox {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 15px 10px;
        width: 100%;
        cursor: pointer;
        user-select: none;

        .default {
            font-weight: 600;
            font-size: 14px;
            color: #333;
        }
    }

    /* 对齐 uView u-checkbox circle + activeColor #7469F4 */
    .checkbox-toggle {
        position: relative;
        flex-shrink: 0;
        width: 22px;
        height: 22px;
    }

    .checkbox-native {
        position: absolute;
        inset: 0;
        margin: 0;
        width: 22px;
        height: 22px;
        opacity: 0;
        cursor: pointer;
        z-index: 1;
    }

    .checkbox-face {
        position: absolute;
        inset: 0;
        box-sizing: border-box;
        width: 22px;
        height: 22px;
        border-radius: 50%;
        border: 2px solid #cccccc;
        background-color: #ffffff;
        pointer-events: none;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background-color 0.15s ease, border-color 0.15s ease;
    }

    .checkbox-native:checked + .checkbox-face {
        background-color: #7469f4;
        border-color: #7469f4;
    }

    .checkbox-native:checked + .checkbox-face::after {
        content: '';
        display: block;
        width: 5px;
        height: 9px;
        margin-bottom: 2px;
        border: solid #ffffff;
        border-width: 0 2px 2px 0;
        transform: rotate(45deg);
    }

    .checkbox-native:focus-visible + .checkbox-face {
        outline: 2px solid #7469f4;
        outline-offset: 2px;
    }
}

.content {
    padding: 10px 20px;
    background-color: #ffffff;
    .container {
        margin-bottom: 10px;
    }

    .default {
        font-weight: 600;
        font-size: 14px;
        color: #333;
    }

    &--title {
        font-size: 16px;
        font-weight: 500;
        color: #000000;
    }

    &--address {
        color: #666666;
        font-size: 14px;
        line-height: 19.5px;
        font-weight: 400;
    }
}

.footer {
    width: 100%;
    padding: 0 16px 30px;
    box-sizing: border-box;
    margin-top: 27.5px;
}

.submit {
    color: #ffffff;
    width: 100%;
    height: 56px;
    border-radius: 30px;
    background-color: #7469f4;
    font-size: 18px;
    font-weight: 500;
}

</style>
