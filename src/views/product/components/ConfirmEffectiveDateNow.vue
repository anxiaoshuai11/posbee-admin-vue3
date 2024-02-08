<template>
    <Modal
      v-model="visible"
      :title="$t('confirmPublishNow')"
      size="md"
      :confirmText="$t('publishNow')"
      @confirm="$emit('comfirmUpdateNow')"
      @cancel="$emit('cancelModal')"
    >
      <b-row class="my-40">
        <b-col lg="12" md="10" sm="12" class="mx-auto">
          <div>{{ langReplace($t('publishNowTips'), publiceTime) }}</div>
        </b-col>
      </b-row>
    </Modal>
  </template>
  
  <script>
    import {mapState} from 'vuex'
  
    export default {
      data() {
        return{
          visible: false
        }
      },
      computed: {
        ...mapState("recommend", ['publiceTime']),
      }
    }
  
  </script>
  
  <style>
  
  </style>
  