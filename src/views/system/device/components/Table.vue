<template>
    <div class="default-card pb-40 mt-12">
        <!--新建设备-->
        <b-table class="position-relative" :items="tableData" :responsive="true" :fields="tableColumns" show-empty primary-key="id" :empty-text="$t('tableNoData')">
            <template #cell(realDeviceName)="{ item }">
                <div class="color333 ws-noWrp">
                    {{ item.realDeviceName }}
                </div>
                <span class="outTime" v-if="isOutTime(item)">
                    {{ $t('outOfTime') }}
                </span>
            </template>
            <template #cell(lastLoginTime)="{ item }">
                <div class="color333 ws-noWrp">
                    {{ formatTime(item.lastLoginTime) }}
                </div>
            </template>
            <template #cell(appType)="{ item }">
                <div class="color333 ws-noWrp">
                    {{ appTypeMap[item.appType] || '' }}
                </div>
            </template>
            <template #cell(actions)="{ item }">
                <ActionDropdown :is-out-time="isOutTime(item)" @click="(action) => actionFun(action, item)" />
            </template>
        </b-table>
        <Pagination :table-data="tableData" :total-rows="totalRows" @pagination="(val) => $bus.$emit('updateDeviceList', val)" />

        <EditDeviceModal />
    </div>
</template>

<script>
import { device_app_del, unbind_device } from '@/api/modules/setting';
import ActionDropdown from './ActionDropdown';
import EditDeviceModal from './EditDeviceModal';

export default {
    components: {
        ActionDropdown,
        EditDeviceModal
    },
    props: {
        tableData: {
            type: Array,
            default: () => []
        },
        totalRows: {
            type: [String, Number],
            default: 0
        }
    },
    data() {
        const baseUrl = 'https://s3.us-east-2.amazonaws.com/www.posbee.com';
        // 产品
        this.productTypeOption = [
            // POS
            {
                label: 'Fronttab',
                value: 2,
                iosDow: 'https://apps.apple.com/us/app/fronttab/id6463403925',
                androidDow: `${baseUrl}/posbee-store/download/Fronttab.apk`,
                appUrl: `${baseUrl}/posbee-store/download/prod_download.png`
            },
            // 便携POS
            {
                label: 'Front Waitlist',
                value: 1,
                iosDow: 'https://apps.apple.com/us/app/front-waitlist/id6463503137',
                androidDow: `${baseUrl}/posbee-kiosk/download/Front_Waitlist.apk`,
                appUrl: `${baseUrl}/posbee-store/download/prod_download.png`
            }
        ];
        this.userStatusOptions = [
            // 所有状态
            { label: this.$t('allStates'), value: '' },
            // 未配对
            { label: this.$t('unpaired'), value: 0 },
            // 已配对
            { label: this.$t('paired'), value: 1 }
        ];
        return {
            // 应用类型映射表
            appTypeMap: {
                1: 'Front Station',
                2: 'Fronttab',
                3: 'Front KIOSK',
                5: 'Front KDS',
                6: 'Front',
                7: 'Front Table'
            },
            tableColumns: [
                // 设备名称
                { key: 'realDeviceName', label: this.$t('deviceName') },
                // 设备编号
                { key: 'serialNumber', label: this.$t('merchantNum') },
                // 设备类型
                { key: 'deviceType', label: this.$t('merchantType') },
                // 软件类型
                { key: 'appType', label: this.$t('softType') },
                // 当前版本号
                { key: 'currentVersion', label: this.$t('currentVersion') },
                // 最后登录时间
                { key: 'lastLoginTime', label: this.$t('lastLoginTime') },
                // 操作
                { key: 'actions', label: this.$t('actions') }
            ]
        };
    },
    methods: {
        actionFun(action, row) {
            const { type } = action;
            if (type === 'editBtn') {
                this.$bus.$emit('editDeviceModal', row);
            } else if (type === 'deleteBtn') {
                this.deleteDevice(row);
            }
        },
        deleteDevice(row) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                // 是否要删除该设备
                content: this.$t('confirm.deleteDevice'),
                confirmCallback: ({ hideModal }) => {
                    const params = {
                        id: row.id
                    };
                    device_app_del(params).then(() => {
                        hideModal();
                        this.$bus.$emit('updateDeviceList');
                        this.$message.success();
                    });
                }
            });
        },
        formatTime(time) {
            return Date.intlDateTimeFormat({ timestamp: time, format: 'MM/DD/YYYY hh:mm a' });
        },
        isOutTime(item) {
            const now = Date.now(); // 当前时间戳
            const thirtyDays = 30 * 24 * 60 * 60 * 1000; // 30天的毫秒数
            return now - item.lastLoginTime > thirtyDays;
        }
    }
};
</script>

<style lang="scss" scoped>
.outTime {
    background-color: #fff6d4;
    color: #a16222;
    padding: 0 5px;
    font-size: 12px;
}
</style>
