<template>
    <Modal v-model="visible" modalType="" size="lg">
        <div slot="header"></div>
        <div style="height: 50vh" class="d-flex justify-content-center align-items-center">
            <div v-if="!saveSuccess">
                <div class="font-weight-bolder font-large-1 text-center">{{ $t('savingSchemePleaseWait') }}</div>
                <div class="text-center mt-40 font-medium-4">{{ currentSave && currentSave.name }} {{ $t('savingScheme') }}</div>
            </div>
            <div v-if="!errorList.length && saveSuccess">
                <div class="font-weight-bolder font-large-1 text-center">{{ $t('saveSuccessful') }}</div>
                <div class="d-flex justify-content-center">
                    <b-button class="w-90 resetBtn cancel-btn mt-40" variant="outline-primary" @click="$emit('cancel')">{{ $t('closeBtn') }}</b-button>
                </div>
            </div>
            <div v-if="errorList.length && saveSuccess">
                <div class="font-weight-bolder font-large-1 text-center">{{ $t('saveFailed') }}</div>
                <div class="mt-20 bg-f5f5f5 p-20" style="min-width: 30vw; max-width: 50vw">
                    <div>{{ langReplace($t('schemesSavedSuccessfully'), [successList.length]) }} : {{ successList.join(' / ') }}</div>
                    <div>{{ langReplace($t('schemesFailedToSave'), [errorList.length]) }} : {{ errorListText }}</div>
                </div>
                <div class="d-flex justify-content-center">
                    <b-button class="w-116 resetBtn cancel-btn mt-40" variant="primary" @click="$emit('retry')">{{ $t('retry') }}</b-button>
                    <b-button class="w-116 resetBtn cancel-btn mt-40 ml-20" variant="outline-primary" @click="$emit('cancel')">{{ $t('closeBtn') }}</b-button>
                </div>
            </div>
        </div>
        <div slot="footer"></div>
    </Modal>
</template>

<script>
export default {
    props: {
        currentSave: {
            type: Object,
            default: () => {}
        },
        successList: {
            type: Array,
            default: () => []
        },
        errorList: {
            type: Array,
            default: () => []
        },
        needSaveLength: {
            type: [Number, String],
            default: 0
        }
    },
    data() {
        return {
            visible: false
        };
    },
    computed: {
        errorListText() {
            return this.errorList
                .map((item) => {
                    return item.name;
                })
                .join(' / ');
        },
        saveSuccess() {
            return this.errorList.length + this.successList.length === this.needSaveLength;
        }
    }
};
</script>

<style></style>
